import "server-only";

import type { z } from "zod";
import type { Locale } from "@/i18n/locale";
import { understandWithRules, type GoalInput } from "@/modules/goal-intelligence/understand";
import { goalContextSchema, type GoalContext } from "@/modules/goal-intelligence/types";
import type { FoundPhoto, SceneImage } from "@/modules/image-generation/types";
import { Ctx } from "@/modules/packs/kit";
import { nextWithRules } from "@/modules/questionnaire/next";
import {
  MAX_QUESTIONS, questionSchema, toExchanges,
  type Answers, type AskedQuestion, type Exchange, type Question, type QuestionGroup,
} from "@/modules/questionnaire/types";
import { planWithRules, startingPoint } from "@/modules/roadmap/rules";
import { planBodySchema, type Plan, type PlanBody } from "@/modules/roadmap/types";
import { findUnsafeImagery, findUnsafeText } from "@/modules/safety/output";
import { screen } from "@/modules/safety/screen";
import { storyWithRules } from "@/modules/storyboard/rules";
import { storyBodySchema, type SceneDraft, type Story, type StoryBody } from "@/modules/storyboard/types";
import { takeCall } from "./budget";
import { fixLettersIn } from "./letters";
import { systemPrompt } from "./prompts";
import { getImageProvider, getPhotoSearch, getTextProvider } from "./registry";
import { pickDraft, questionsDraft, searchesDraft, storyDraft, understandingDraft, type QuestionDraft } from "./schemas";
import { RefusedError, type TextTask } from "./text-provider";

const TIMEOUT_MS: Record<TextTask, number> = { understand: 25_000, questions: 20_000, story: 50_000, plan: 50_000, searches: 15_000, pick: 20_000 };
const ATTEMPTS = 2;

/** One line per call, for cost and health. Never the goal, answers or output. */
function log(entry: Record<string, string | number>) {
  console.info(JSON.stringify({ at: "ai", ...entry }));
}

/**
 * Asks the configured model, checks what comes back and tries once more if it's
 * no good. Returns null when there is no model or no usable answer, and the
 * caller uses the built-in rules instead.
 */
async function ask<S extends z.ZodType, T>(
  task: TextTask,
  locale: Locale,
  schema: S,
  input: object,
  accept: (draft: z.infer<S>) => T,
): Promise<T | null> {
  const provider = getTextProvider();
  if (!provider) return null;
  const sent = JSON.stringify(input);
  for (let attempt = 1; attempt <= ATTEMPTS; attempt++) {
    if (!takeCall()) {
      log({ task, outcome: "daily limit" });
      return null;
    }
    const started = Date.now();
    let tokens = {};
    try {
      const result = await provider.write({
        task,
        schema,
        system: systemPrompt(task, locale),
        input: sent,
        signal: AbortSignal.timeout(TIMEOUT_MS[task]),
      });
      tokens = { in: result.tokensIn, out: result.tokensOut };
      const value = locale === "bs" ? fixLettersIn(result.value, sent) : result.value;
      const accepted = accept(schema.parse(value));
      log({ task, provider: provider.id, attempt, ms: Date.now() - started, ...tokens, outcome: "ok" });
      return accepted;
    } catch (error) {
      // Only the kind of error: messages can quote what the person wrote.
      const outcome = error instanceof Error ? error.constructor.name : "unknown";
      log({ task, provider: provider.id, attempt, ms: Date.now() - started, ...tokens, outcome });
      if (error instanceof RefusedError) return null;
    }
  }
  return null;
}

function assertSafe(texts: string[]) {
  if (findUnsafeText(texts)) throw new Error("unsafe text");
}

/** Every string anywhere in a value. */
function strings(value: unknown): string[] {
  if (typeof value === "string") return [value];
  return value && typeof value === "object" ? Object.values(value).flatMap(strings) : [];
}

const slug = (text: string) =>
  text.toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^[^a-z]+|_+$/g, "").slice(0, 40);

function toQuestions(drafts: QuestionDraft[], asked: Set<string>, room: number): Question[] {
  assertSafe(strings(drafts));
  return drafts
    .filter((d) => !asked.has(slug(d.id)))
    .slice(0, room)
    .map((d) => {
      const kind = d.kind !== "text" && d.options.length < 2 ? "text" : d.kind;
      return questionSchema.parse({
        id: slug(d.id),
        label: d.label,
        prompt: d.prompt,
        hint: d.hint || undefined,
        kind,
        options: kind === "text" ? [] : d.options.slice(0, 6),
        max: kind === "many" ? 2 : undefined,
        placeholder: d.placeholder || undefined,
      });
    });
}

export type Blocked = { status: "support" | "declined" };
export type Understood = { status: "ok"; context: GoalContext; preview: SceneImage } & QuestionGroup;

export async function understand(input: GoalInput): Promise<Understood | Blocked> {
  // Built-in screening always runs first, whatever model is configured.
  const screening = screen(input.goal);
  if (screening.outcome !== "ok") return { status: screening.outcome };

  const base = understandWithRules(input);
  const byModel = await ask(
    "understand", input.locale, understandingDraft,
    { goal: input.goal, areaChosenByPerson: input.domain, alreadyKnown: base.facts },
    (draft) => {
      assertSafe([draft.title, draft.summary]);
      const context = goalContextSchema.parse({
        ...base,
        source: "ai",
        title: draft.title,
        summary: draft.summary,
        intent: draft.intent,
        domains: input.domain ? [input.domain] : [...new Set(draft.domains)].slice(0, 3),
        ambiguous: draft.ambiguous && !input.domain,
        // Our own flags are never dropped, only added to.
        safety: [...new Set([...base.safety, ...draft.safety])],
      });
      const questions = toQuestions(draft.questions, new Set(), 3);
      if (questions.length === 0) throw new Error("no questions");
      return { context, questions, done: false };
    },
  );
  const result = byModel ?? { context: base, ...nextWithRules(new Ctx(base)) };
  return { status: "ok", ...result, preview: await previewOf(result.context, []) };
}

/** Typed answers get the same screening as the goal. */
function screened(context: GoalContext, exchanges: Exchange[]): GoalContext | Blocked {
  const safety = new Set(context.safety);
  for (const text of [context.goal, ...exchanges.map((e) => e.text ?? "")]) {
    const result = screen(text);
    if (result.outcome !== "ok") return { status: result.outcome };
    result.flags.forEach((flag) => safety.add(flag));
  }
  return { ...context, safety: [...safety] };
}
const isBlocked = (value: object): value is Blocked => "status" in value;

const person = (context: GoalContext, exchanges: Exchange[]) => ({
  goal: context.goal,
  title: context.title,
  intent: context.intent,
  areas: context.domains,
  safetyConcerns: context.safety,
  facts: context.facts,
  answers: exchanges.map((e) => ({ id: e.id, question: e.question, answer: e.said || "(skipped)" })),
});

export type NextQuestions = { status: "ok"; preview: SceneImage } & QuestionGroup;

export async function nextQuestions(goal: GoalContext, exchanges: Exchange[]): Promise<NextQuestions | Blocked> {
  const context = screened(goal, exchanges);
  if (isBlocked(context)) return context;
  const room = MAX_QUESTIONS - exchanges.length;
  const asked = new Set(exchanges.map((e) => e.id));
  const byModel = goal.source === "ai" && room > 0
    ? await ask("questions", goal.locale, questionsDraft, person(context, exchanges), (draft) => {
        const questions = toQuestions(draft.questions, asked, room);
        return { questions, done: questions.length === 0 };
      })
    : null;
  // Without a model, finish an interview the model began rather than start another.
  const group = byModel ?? (goal.source === "ai" && exchanges.length >= 4
    ? { questions: [], done: true }
    : nextWithRules(new Ctx(context, exchanges)));
  return { status: "ok", ...group, preview: await previewOf(context, exchanges) };
}

async function picturesFor(body: StoryBody, samples: Record<string, string | null>) {
  return getImageProvider().generate({ scenes: body.scenes, direction: body.direction, samples });
}

/** The picture that comes into focus during the questions. */
async function previewOf(context: GoalContext, exchanges: Exchange[]): Promise<SceneImage> {
  const { body, samples } = storyWithRules(new Ctx(context, exchanges));
  const [first] = await picturesFor({ ...body, scenes: body.scenes.slice(0, 1) }, samples);
  return first;
}

async function finishStory(
  body: StoryBody, samples: Record<string, string | null>, source: Story["source"], exchanges: Exchange[],
): Promise<Story> {
  const images = await picturesFor(body, samples);
  return {
    ...body,
    source,
    createdAt: new Date().toISOString(),
    scenes: body.scenes.map((scene, i) => ({ ...scene, image: images[i] })),
    moment: exchanges.find((e) => e.id === "moment")?.said || null,
  };
}

export interface Pictures {
  status: "ok";
  images: SceneImage[];
  /** False when searching is switched off or didn't work this time. */
  searched: boolean;
}

/**
 * Finds a stock photograph for each scene. The model writes search words and
 * then judges what came back, because the first result is often off the mark.
 */
export async function findPictures(scenes: SceneDraft[], locale: Locale): Promise<Pictures> {
  const none: Pictures = { status: "ok", images: scenes.map(() => ({ kind: "none" })), searched: false };
  const search = getPhotoSearch();
  // Scenes can come from the browser, so they get the same checks as anything else.
  if (!search || findUnsafeImagery(scenes.map((s) => s.imagePrompt))) return none;
  const shown = scenes.map(({ id, imagePrompt }) => ({ id, shows: imagePrompt }));
  const words = await ask("searches", locale, searchesDraft, { scenes: shown }, (draft) => {
    const byScene = new Map(draft.scenes.map((s) => [s.id, [s.specific, s.broader].filter((w) => w.trim())]));
    if (!scenes.every((s) => byScene.get(s.id)?.length)) throw new Error("a scene has no search words");
    return byScene;
  });
  if (!words) return none;

  const found = await Promise.all(scenes.map(async (scene) => {
    const lists = await Promise.all(words.get(scene.id)!.map((w) => search(w.slice(0, 80)).catch(() => null)));
    if (lists.every((list) => !list)) log({ task: "photo search", outcome: "failed" });
    const usable = lists.flatMap((list) => list ?? []).filter((photo) => !findUnsafeImagery([photo.shows]));
    return new Map(usable.map((photo) => [photo.id, photo]));
  }));
  if (found.every((photos) => !photos.size)) return none;

  const chosen = await ask(
    "pick", locale, pickDraft,
    { scenes: shown.map((s, i) => ({ ...s, candidates: [...found[i].values()].map(({ id, shows }) => ({ id, shows })) })) },
    (draft) => {
      const used = new Set<string>();
      return scenes.map((scene, i): FoundPhoto | null => {
        const photo = found[i].get(draft.scenes.find((s) => s.id === scene.id)?.photo ?? "");
        if (!photo || used.has(photo.id)) return null;
        used.add(photo.id);
        return photo;
      });
    },
  );
  if (!chosen) return none;
  return {
    status: "ok", searched: true,
    images: chosen.map((photo, i) => photo
      ? {
          kind: "sample", src: photo.src, width: photo.width, height: photo.height, focusX: 50,
          alt: scenes[i].description, credit: photo.credit, creditUrl: photo.creditUrl,
        }
      : { kind: "none" }),
  };
}

/** Our own samples first, then a search for the scenes they can't show. */
async function withFoundPictures(story: Story, locale: Locale): Promise<Story> {
  if (story.scenes.every((s) => s.image.kind !== "none")) return story;
  const { images, searched } = await findPictures(story.scenes, locale);
  if (!searched) return story;
  return {
    ...story, picturesSearched: true,
    scenes: story.scenes.map((s, i) => (s.image.kind === "none" ? { ...s, image: images[i] } : s)),
  };
}

export async function writeStory(goal: GoalContext, exchanges: Exchange[]): Promise<{ status: "ok"; story: Story } | Blocked> {
  const context = screened(goal, exchanges);
  if (isBlocked(context)) return context;
  const builtIn = storyWithRules(new Ctx(context, exchanges));
  const photos = new Map(builtIn.body.scenes.map((s) => [builtIn.samples[s.id], s.description]));
  const byModel = await ask(
    "story", goal.locale, storyDraft,
    { ...person(context, exchanges), availablePhotos: [...photos].filter(([id]) => id).map(([id, shows]) => ({ id, shows })) },
    (draft) => {
      const scenes = draft.scenes.slice(0, 4).map(({ sample, ...scene }, i) => ({ ...scene, id: `scene-${i + 1}` }));
      const body = storyBodySchema.parse({ ...draft, scenes });
      assertSafe(strings(body));
      if (findUnsafeImagery([body.direction, ...body.scenes.map((s) => s.imagePrompt)])) throw new Error("unsafe imagery");
      const samples = Object.fromEntries(
        draft.scenes.slice(0, 4).map((s, i) => [`scene-${i + 1}`, photos.has(s.sample) ? s.sample : null]),
      );
      return { body, samples };
    },
  );
  const { body, samples } = byModel ?? builtIn;
  const story = await finishStory(body, samples, byModel ? "ai" : "rules", exchanges);
  return { status: "ok", story: await withFoundPictures(story, goal.locale) };
}

function finishPlan(body: PlanBody, source: Plan["source"], c: Ctx): Plan {
  return {
    ...body, source, createdAt: new Date().toISOString(),
    startingPoint: startingPoint(c.exchanges), months: c.months ?? null,
  };
}

export async function writePlan(
  goal: GoalContext, exchanges: Exchange[], existingActionIds: string[] = [],
): Promise<{ status: "ok"; plan: Plan } | Blocked> {
  const context = screened(goal, exchanges);
  if (isBlocked(context)) return context;
  const c = new Ctx(context, exchanges);
  const byModel = await ask(
    "plan", goal.locale, planBodySchema,
    { ...person(context, exchanges), ...(existingActionIds.length ? { existingActionIds } : {}) },
    (body) => {
      assertSafe(strings(body));
      const ids = body.milestones.flatMap((m) => m.actions.map((a) => a.id));
      if (new Set(ids).size !== ids.length) throw new Error("repeated action ids");
      if (body.milestones[0].actions.length < 3) throw new Error("too few first steps");
      return body;
    },
  );
  return { status: "ok", plan: finishPlan(byModel ?? planWithRules(c), byModel ? "ai" : "rules", c) };
}

export interface Rebuilt {
  status: "ok";
  context: GoalContext;
  preview: SceneImage;
  questions: AskedQuestion[];
  interviewDone: boolean;
  story: Story | null;
  plan: Plan | null;
}

/**
 * Replays a dream through the built-in rules with answers we already have.
 * Used to change the language of a dream, and to open the example.
 */
export async function rebuild(input: GoalInput & { answers: Answers }): Promise<Rebuilt | Blocked> {
  const { answers } = input;
  const context = understandWithRules(input);
  const questions: AskedQuestion[] = [];
  let interviewDone = false;
  for (let group = 1; group <= MAX_QUESTIONS && !interviewDone; group++) {
    if (questions.some((q) => !answers[q.id])) break;
    const next = nextWithRules(new Ctx(context, toExchanges(questions, answers)));
    questions.push(...next.questions.map((q) => ({ ...q, group })));
    interviewDone = next.done;
  }
  interviewDone &&= questions.every((q) => answers[q.id]);
  const exchanges = toExchanges(questions, answers);
  const safe = screened(context, exchanges);
  if (isBlocked(safe)) return safe;
  const c = new Ctx(safe, exchanges);
  const { body, samples } = storyWithRules(c);
  return {
    status: "ok", context, questions, interviewDone,
    preview: await previewOf(safe, exchanges),
    story: interviewDone ? await finishStory(body, samples, "rules", exchanges) : null,
    plan: interviewDone ? finishPlan(planWithRules(c), "rules", c) : null,
  };
}
