import type { Locale } from "@/i18n/locale";
import type { DomainId, GoalContext } from "@/modules/goal-intelligence/types";
import type { SceneImage } from "@/modules/image-generation/types";
import type { Answers, AskedQuestion } from "@/modules/questionnaire/types";
import type { Plan } from "@/modules/roadmap/types";
import type { Story } from "@/modules/storyboard/types";

export interface DreamProject {
  id: string;
  createdAt: string;
  updatedAt: string;
  isExample: boolean;
  goal: string;
  title: string;
  /** The language the questions, story and plan are written in. */
  locale: Locale;
  /** Set when the person corrected what we thought the goal was about. */
  domain?: DomainId;
  /** Missing only on dreams saved by the first prototype. */
  context?: GoalContext;
  /** The picture that comes into focus during the questions. */
  preview?: SceneImage;
  questions: AskedQuestion[];
  /** True when the last answer needed no more questions. */
  interviewDone: boolean;
  answers: Answers;
  story?: Story;
  plan?: Plan;
  /** Ids of completed actions. */
  done: string[];
  /** Completed actions that a revised plan no longer contains. */
  past: { id: string; title: string }[];
}
