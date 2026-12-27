import { describe, expect, it } from "vitest";
import { CATEGORY_IDS } from "@/modules/goal-discovery/categories";
import { activeQuestions, firstUnanswered, isComplete, progress, withAnswer } from "@/modules/questionnaire/engine";
import type { Answers } from "@/modules/questionnaire/types";

const ids = (category: (typeof CATEGORY_IDS)[number], answers: Answers = {}) =>
  activeQuestions({ category, answers }).map((q) => q.id);

describe("questionnaire", () => {
  it("adapts to the category", () => {
    expect(ids("travel")).toContain("travel_kind");
    expect(ids("career")).not.toContain("travel_kind");
  });

  it("branches on earlier answers", () => {
    expect(ids("career", { career_path: "own" })).toContain("first_customer");
    expect(ids("career", { career_path: "new_role" })).toContain("role_gap");
    expect(ids("travel", { travel_kind: "physical" })).not.toContain("ties");
  });

  it("drops answers that a changed answer makes irrelevant", () => {
    const answers = { stage: "stalled", stall_reason: "money", career_path: "own", first_customer: "type" };
    const next = withAnswer({ category: "career", answers }, "career_path", "grow");
    expect(next).toEqual({ stage: "stalled", stall_reason: "money", career_path: "grow" });
  });

  it.each(CATEGORY_IDS)("can be finished for %s, choosing any option", (category) => {
    for (const pick of [0, 1, 2, 99]) {
      let answers: Answers = {};
      let last = 0;
      for (let guard = 0; guard < 30; guard++) {
        const q = firstUnanswered({ category, answers });
        if (!q) break;
        const value =
          q.kind === "text" ? "" : q.kind === "multi" ? [] : q.options[Math.min(pick, q.options.length - 1)].value;
        answers = withAnswer({ category, answers }, q.id, value);
        last = progress({ category, answers });
      }
      expect(isComplete({ category, answers })).toBe(true);
      expect(last).toBe(1);
      expect(Object.keys(answers).length).toBeLessThanOrEqual(12);
    }
  });
});
