import { mkdirSync, writeFileSync } from "node:fs";
import { afterAll, describe, expect, it, vi } from "vitest";
import * as engine from "@/modules/ai/engine";
import { toExchanges, type Answers, type AskedQuestion } from "@/modules/questionnaire/types";
import { firstOpen, withGroup } from "@/modules/questionnaire/interview";
import { answerTo, dream } from "../tests/helpers";
import { GOALS } from "../tests/goals";

/**
 * Runs goals through the configured model and writes each result next to the
 * built-in one, for a person to read: evals/results/<n>.md
 *
 *   TEXT_PROVIDER=claude-code npm run compare
 *   ONLY=1,3 ... only those goals. GOAL="..." one goal of your own.
 */
const goals = process.env.GOAL
  ? [[process.env.GOAL, process.env.LOCALE === "en" ? "en" : "bs"] as const]
  : GOALS.slice(0, 12).map(([goal, locale]) => [goal, locale] as const);
const only = process.env.ONLY?.split(",").map(Number);
const out = process.env.OUT ?? "evals/results";
mkdirSync(out, { recursive: true });

/** What each call took, from the engine's own log. */
const calls: string[] = [];
vi.spyOn(console, "info").mockImplementation((line: string) => void calls.push(line));
afterAll(() => writeFileSync(`${out}/calls.jsonl`, calls.join("\n")));

type Plan = ReturnType<typeof dream>["plan"];
type Body = ReturnType<typeof dream>["story"]["body"];

const show = (questions: AskedQuestion[], answers: Answers, story: Body, plan: Plan) => [
  "### Questions",
  ...questions.map((q) => {
    const a = answers[q.id];
    return `- **${q.prompt}** ${q.options.map((o) => (a.values.includes(o.value) ? `[${o.label}]` : o.label)).join(" / ")}${a.text ? `[${a.text}]` : ""}`;
  }),
  "", "### Story", `**${story.title}** ${story.narrative}`,
  ...story.scenes.map((s) => `- ${s.title}: ${s.caption}`),
  "", "### Plan", plan.summary,
  ...plan.milestones.flatMap((m) => [
    `- **${m.title}.** ${m.detail} (${m.doneWhen} | ${m.indicator})`,
    ...m.actions.map((a) => `  - ${a.title}: ${a.how} _${a.why}_ (${a.doneWhen})`),
  ]),
  ...plan.assumptions.map((a) => `- _${a.kind}_: ${a.text}`),
  ...(plan.reality ? [`- **reality**: ${plan.reality.text} → ${plan.reality.instead}`] : []),
  ...plan.care.map((c) => `- _care_: ${c}`),
].join("\n");

describe.concurrent("model next to rules", () => {
  for (const [i, [goal, locale]] of goals.entries()) {
    it.skipIf(only && !only.includes(i + 1))(`${i + 1}. ${goal}`, async () => {
      vi.stubEnv("AI_DAILY_CALLS", "1000");
      const started = Date.now();
      const first = await engine.understand({ goal, locale });
      if (first.status !== "ok") throw new Error(first.status);
      const { context } = first;
      let interview = withGroup({ questions: [], answers: {}, interviewDone: false }, first);
      while (!interview.interviewDone || firstOpen(interview)) {
        const open = firstOpen(interview);
        if (open) {
          interview.answers[open.id] = answerTo(open, {}, i % 3);
          continue;
        }
        const next = await engine.nextQuestions(context, toExchanges(interview.questions, interview.answers));
        if (next.status !== "ok") throw new Error(next.status);
        interview = withGroup(interview, next);
      }
      const asked = Date.now();
      const exchanges = toExchanges(interview.questions, interview.answers);
      const [story, plan] = await Promise.all([engine.writeStory(context, exchanges), engine.writePlan(context, exchanges)]);
      if (story.status !== "ok" || plan.status !== "ok") throw new Error("blocked");
      const rules = dream(goal, locale, { pick: i % 3 });
      const seconds = (ms: number) => Math.round(ms / 1000);
      writeFileSync(`${out}/${String(i + 1).padStart(2, "0")}.md`, [
        `# ${goal}`,
        `Understood by ${context.source}, story by ${story.story.source}, plan by ${plan.plan.source}. Questions ${seconds(asked - started)} s, story and plan ${seconds(Date.now() - asked)} s.`,
        `${context.title}: ${context.summary} (${context.intent}, ${context.domains.join(", ")}, ambiguous: ${context.ambiguous}, safety: ${context.safety.join(", ") || "none"})`,
        "", "## Model", show(interview.questions, interview.answers, story.story, plan.plan),
        "", "## Rules", show(rules.questions, rules.answers, rules.story.body, rules.plan), "",
      ].join("\n"));
      expect([context.source, story.story.source, plan.plan.source]).toEqual(["ai", "ai", "ai"]);
    });
  }
});
