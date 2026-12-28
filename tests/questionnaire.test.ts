import { describe, expect, it } from "vitest";
import { plain } from "@/i18n/locale";
import { withAnswer } from "@/modules/questionnaire/interview";
import { MAX_QUESTIONS, questionSchema } from "@/modules/questionnaire/types";
import { INTENT_IDS } from "@/modules/goal-intelligence/types";
import { packById } from "@/modules/packs";
import { dream, strings } from "./helpers";
import { GOALS } from "./goals";

/** Money words that have no place in a question about, say, fitness. */
const MONEY = /\b(novac|novca|novcem|usted|stednj|prihod|plat[aue]|budzet|dug(ova|ovi)|kredit|rat[aeu]|troskov|savings?|income|salary|budget|debts?|loan|money|afford|cost)/;
const NEEDS_NO_MONEY = ["fitness", "run_event", "weight_loss", "learn_language", "leadership", "family_time", "learn_instrument"];

describe("adaptive questions", () => {
  it.each(GOALS)("asks 4 to 6 good questions about “%s”", (goal, locale) => {
    for (const pick of [0, 1, 2, 9]) {
      const { questions, ids } = dream(goal, locale, { pick });
      expect(questions.length).toBeGreaterThanOrEqual(4);
      expect(questions.length).toBeLessThanOrEqual(MAX_QUESTIONS);
      expect(new Set(ids).size).toBe(ids.length);
      for (const { group: _, ...q } of questions) {
        questionSchema.parse(q);
        if (q.kind !== "text") expect(q.options.length).toBeGreaterThanOrEqual(2);
      }
    }
  });

  it.each(GOALS.filter(([, , intent]) => NEEDS_NO_MONEY.includes(intent)))("never brings up money for “%s”", (goal, locale) => {
    for (const pick of [0, 1, 2, 3, 9]) {
      const { questions, plan } = dream(goal, locale, { pick });
      expect(strings(questions).map(plain).filter((s) => MONEY.test(s))).toEqual([]);
      expect(strings(plan).map(plain).filter((s) => /\b(ustedj|stednj|investi|savings account|emergency fund)/.test(s))).toEqual([]);
    }
  });

  it("asks about money when the goal is money", () => {
    expect(strings(dream("Želim uštedjeti 10.000 KM.").questions).map(plain).some((s) => MONEY.test(s))).toBe(true);
  });

  it("doesn't ask for what the goal already says", () => {
    expect(dream("Želim uštedjeti 10.000 KM.").ids).toContain("when");
    expect(dream("Želim uštedjeti 10.000 KM za 12 mjeseci.").ids).not.toContain("when");
    expect(dream("Želim naučiti italijanski od nule.").ids).not.toContain("level");
    expect(dream("Želim naučiti italijanski.").ids).toContain("level");
  });

  it("asks two people with the same goal different questions", () => {
    const texts = (level: string) =>
      dream("Želim naučiti italijanski jezik.", "bs", { choices: { use: level } }).questions.map((q) => q.prompt);
    expect(texts("work")).not.toEqual(texts("talk"));
  });

  it.each([["Želim biti sretan.", "bs"], ["I want a better life.", "en"]] as const)("starts “%s” by asking which part of life", (goal, locale) => {
    const health = dream(goal, locale, { choices: { area: "health" } });
    const travel = dream(goal, locale, { choices: { area: "travel" } });
    expect(health.ids[0]).toBe("area");
    expect(health.ids.slice(1)).not.toEqual(travel.ids.slice(1));
    expect(health.plan.milestones.map((m) => m.id)).not.toEqual(travel.plan.milestones.map((m) => m.id));
    expect(health.questions.length).toBeLessThanOrEqual(MAX_QUESTIONS);
  });

  it("works out later questions again when an earlier answer changes", () => {
    const before = dream("Želim naučiti italijanski jezik.", "bs", { choices: { use: "talk" } });
    const first = before.questions[0];
    const other = first.options.find((o) => o.value !== "talk")!;
    const after = withAnswer(before, first.id, { values: [other.value] });
    expect(after.interviewDone).toBe(false);
    expect(after.questions.every((q) => q.group <= first.group)).toBe(true);
    // Nothing is thrown away: what is asked again is already filled in.
    expect(Object.keys(after.answers)).toEqual(Object.keys(before.answers));
    expect(withAnswer(before, first.id, before.answers[first.id]).interviewDone).toBe(true);
  });

  it("has something to ask for every intent", () => {
    for (const intent of INTENT_IDS) expect(packById(intent).intent).toBe(intent);
  });
});
