import type { Locale } from "@/i18n/locale";
import type { DomainId } from "@/modules/goal-intelligence/types";
import { understandWithRules } from "@/modules/goal-intelligence/understand";
import { Ctx } from "@/modules/packs/kit";
import { firstOpen, withAnswer, withGroup } from "@/modules/questionnaire/interview";
import { nextWithRules } from "@/modules/questionnaire/next";
import { toExchanges, type Answer, type Answers, type AskedQuestion, type Question } from "@/modules/questionnaire/types";
import { planWithRules } from "@/modules/roadmap/rules";
import { storyWithRules } from "@/modules/storyboard/rules";

/** An answer per question id. Anything not listed gets the option at `pick`. */
export type Choices = Record<string, string | { text: string }>;

export function answerTo(q: Question, choices: Choices = {}, pick = 0): Answer {
  const chosen = choices[q.id];
  if (typeof chosen === "object") return { values: [], text: chosen.text };
  if (chosen) {
    if (!q.options.some((o) => o.value === chosen)) throw new Error(`"${q.id}" has no option "${chosen}"`);
    return { values: [chosen] };
  }
  if (q.kind === "text") return { values: [], text: q.placeholder ?? "Something of mine" };
  return { values: [q.options[Math.min(pick, q.options.length - 1)].value] };
}

/** Goes through a whole dream the way the app does. `pick: "skip"` answers nothing. */
export function dream(
  goal: string,
  locale: Locale = "bs",
  { choices, pick = 0, domain }: { choices?: Choices; pick?: number | "skip"; domain?: DomainId } = {},
) {
  const context = understandWithRules({ goal, locale, domain });
  let interview = { questions: [] as AskedQuestion[], answers: {} as Answers, interviewDone: false };
  const now = () => new Ctx(context, toExchanges(interview.questions, interview.answers));
  for (let turn = 0; !interview.interviewDone || firstOpen(interview); turn++) {
    if (turn > 20) throw new Error("The questionnaire never ended");
    const open = firstOpen(interview);
    interview = open
      ? withAnswer(interview, open.id, pick === "skip" ? { values: [] } : answerTo(open, choices, pick))
      : withGroup(interview, nextWithRules(now()));
  }
  const c = now();
  return { context, ...interview, ids: interview.questions.map((q) => q.id), plan: planWithRules(c), story: storyWithRules(c) };
}

/** Every string anywhere in a value. */
export function strings(value: unknown): string[] {
  if (typeof value === "string") return [value];
  return value && typeof value === "object" ? Object.values(value).flatMap(strings) : [];
}
