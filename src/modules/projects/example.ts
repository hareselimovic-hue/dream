import type { Locale } from "@/i18n/locale";
import type { GoalInput } from "@/modules/goal-intelligence/understand";
import type { Answers } from "@/modules/questionnaire/types";

const answers = (where: string, moment: string): Answers => ({
  style: { values: ["corner"] },
  experience: { values: ["home"] },
  where: { values: [], text: where },
  resources: { values: ["savings"] },
  when: { values: ["12"] },
  moment: { values: [], text: moment },
});

/** The dream on the landing page. Goes through the same rules as any other. */
export const EXAMPLE: Record<Locale, GoalInput & { answers: Answers }> = {
  en: {
    locale: "en",
    goal: "I want to open a small bakery near the sea",
    answers: answers("On the street that leads down to the harbour", "The smell of the first batch, and the door opening"),
  },
  bs: {
    locale: "bs",
    goal: "Želim otvoriti malu pekaru blizu mora",
    answers: answers("U ulici koja vodi do luke", "Miris prve ture, i vrata se otvaraju"),
  },
};
