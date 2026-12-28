import { describe, expect, it } from "vitest";
import { detectLanguage, plain } from "@/i18n/locale";
import { rebuild } from "@/modules/ai/engine";
import { sampleImage } from "@/modules/image-generation/samples";
import { EXAMPLE } from "@/modules/projects/example";
import type { DreamProject } from "@/modules/projects/types";
import { progressOf, withPlan } from "@/modules/roadmap/progress";
import { planBodySchema } from "@/modules/roadmap/types";
import { findUnsafeImagery, findUnsafeText } from "@/modules/safety/output";
import { storyBodySchema } from "@/modules/storyboard/types";
import { buildFilm } from "@/modules/video-rendering/build-film";
import { sampleShot } from "@/modules/video-rendering/sample";
import { dream, strings } from "./helpers";
import { GOALS } from "./goals";

const EXTRA = [
  "Želim promijeniti posao.", "Želim bolje spavati.", "Želim otplatiti dugove.", "Želim napisati knjigu.",
  "Želim urediti svoj dom.", "Želim više samopouzdanja.", "Želim naći partnera.", "Želim naučiti kuhati.",
  "Želim postati doktor.", "Želim biti sretan.", "Želim da mi pas bude poznat na internetu.",
].map((goal) => [goal, "bs"] as const);
const ALL = [...GOALS.map(([goal, locale]) => [goal, locale] as const), ...EXTRA];

describe("plans and stories", () => {
  it.each(ALL)("are complete, safe and in one language for “%s”", (goal, locale) => {
    for (const pick of [0, 1, 2, 9, "skip"] as const) {
      const { plan, story } = dream(goal, locale, { pick });
      planBodySchema.parse(plan);
      storyBodySchema.parse(story.body);
      const texts = strings({ ...plan, milestones: plan.milestones.map(({ id: _, actions, ...m }) => [m, actions.map(({ id: __, ...a }) => a)]) });
      const shown = [...texts, story.body.title, story.body.narrative, ...story.body.scenes.flatMap((s) => [s.title, s.caption, s.description])];
      expect(shown.join("\n")).not.toMatch(/undefined|NaN|\bnull\b|\[object|\{|\}/);
      expect(findUnsafeText(shown)).toBeNull();
      expect(findUnsafeImagery([story.body.direction, ...story.body.scenes.map((s) => s.imagePrompt)])).toBe(false);
      // The person's own words may be in any language, so look at long texts only.
      const wrong = locale === "bs" ? "en" : "bs";
      expect(texts.filter((t) => t.length > 60 && detectLanguage(t) === wrong)).toEqual([]);

      const ids = plan.milestones.flatMap((m) => m.actions.map((a) => a.id));
      expect(new Set(ids).size).toBe(ids.length);
      expect(plan.milestones[0].actions.length).toBeGreaterThanOrEqual(3);
      for (const id of Object.values(story.samples)) if (id) sampleImage(id);
      // Image models are briefed in English, whatever the person reads.
      // The person's own words at the end are the exception.
      for (const s of story.body.scenes) expect(detectLanguage(s.imagePrompt.split(" Setting:")[0])).toBe("en");
    }
  });

  it("differ for two people with the same goal", () => {
    const beginner = dream("Želim biti u boljoj fizičkoj spremi.", "bs", { pick: 0 });
    const other = dream("Želim biti u boljoj fizičkoj spremi.", "bs", { pick: 2 });
    const actions = (d: typeof beginner) => d.plan.milestones.flatMap((m) => m.actions.map((a) => a.title + a.how));
    const shared = actions(beginner).filter((a) => actions(other).includes(a)).length;
    expect(beginner.plan.summary).not.toBe(other.plan.summary);
    expect(shared).toBeLessThan(actions(beginner).length * 0.75);
  });

  it.each([
    "Želim smršati 5 kg u narednih mjesec dana.",
    "Želim istrčati maraton za 2 mjeseca.",
    "Želim otvoriti restoran za 3 mjeseca.",
  ])("say so when “%s” is too soon, and keep the goal", (goal) => {
    const { plan, context } = dream(goal);
    expect(plan.reality?.text).toBeTruthy();
    expect(plan.reality?.instead).toBeTruthy();
    expect(context.goal).toBe(goal);
  });

  it("don't warn about time that is enough", () => {
    expect(dream("Želim smršati 5 kg za 10 mjeseci.").plan.reality).toBeNull();
  });

  it("tell someone with health goals when to ask a professional", () => {
    expect(plain(dream("Želim smršati 5 kg u narednih mjesec dana.").plan.care.join(" "))).toMatch(/doktor|ljekar|strucn/);
  });
});

describe("the example on the landing page", () => {
  it.each(["bs", "en"] as const)("is a finished dream in %s, with real pictures", async (locale) => {
    const result = await rebuild(EXAMPLE[locale]);
    if (result.status !== "ok") throw new Error(result.status);
    expect(result.interviewDone).toBe(true);
    // Answers that no question asks for would be dead weight.
    expect(result.questions.map((q) => q.id).sort()).toEqual(Object.keys(EXAMPLE[locale].answers).sort());
    expect(result.story!.scenes.every((s) => s.image.kind === "sample")).toBe(true);
    expect(result.plan!.source).toBe("rules");
  });
});

describe("the film", () => {
  it.each(GOALS)("of “%s” lasts 25 to 40 seconds", (goal, locale) => {
    const { body } = dream(goal, locale).story;
    const scenes = body.scenes.map((s) => ({ ...s, image: { kind: "none" as const } }));
    for (const moment of [null, "„Trenutak“"]) {
      const film = buildFilm(body.title, { scenes, moment }, { moment, end: "Kraj", nextStep: "Korak" });
      expect(film.durationMs).toBeGreaterThanOrEqual(25_000);
      expect(film.durationMs).toBeLessThanOrEqual(40_500);
      // Something is always on screen, and captions stay up long enough to read.
      for (let t = 250; t <= film.durationMs; t += 250) {
        // The first frames fade in from black.
        expect(film.shots.some((s, i) => sampleShot(s, film.shots[i + 1], t).opacity > 0)).toBe(true);
      }
      for (const caption of film.captions) expect(caption.end - caption.start).toBeGreaterThanOrEqual(3500);
    }
  });
});

describe("progress", () => {
  const { plan: body } = dream("Želim naučiti italijanski jezik.");
  const plan = { ...body, source: "rules" as const, createdAt: "", startingPoint: [], months: null };
  const [first, second] = plan.milestones;

  it("moves to the next action, then the next milestone, then the end", () => {
    expect(progressOf(plan, []).next?.action.id).toBe(first.actions[0].id);
    expect(progressOf(plan, [first.actions[0].id]).next?.action.id).toBe(first.actions[1].id);
    const firstDone = first.actions.map((a) => a.id);
    expect(progressOf(plan, firstDone)).toMatchObject({ current: 1, reached: 1 });
    expect(progressOf(plan, firstDone).next?.action.id).toBe(second.actions[0].id);
    const all = plan.milestones.flatMap((m) => m.actions.map((a) => a.id));
    expect(progressOf(plan, all)).toEqual({ current: null, next: null, reached: plan.milestones.length });
  });

  it("keeps finished work when a revised plan no longer contains it", () => {
    const done = [first.actions[0].id];
    const project = { plan, done, past: [] } as unknown as DreamProject;
    const shorter = { ...plan, milestones: plan.milestones.slice(1) };
    const revised = withPlan(project, shorter);
    expect(revised.past).toEqual([{ id: first.actions[0].id, title: first.actions[0].title }]);
    // And it isn't listed twice when the step comes back.
    expect(withPlan({ ...project, ...revised } as DreamProject, plan).past).toEqual([]);
  });
});
