import type { DreamProject } from "@/modules/projects/types";
import { MAX_QUESTIONS, type Answer, type AskedQuestion, type Question, type QuestionGroup } from "./types";

type Interview = Pick<DreamProject, "questions" | "answers" | "interviewDone">;

const fits = (question: Question, answer: Answer) =>
  answer.values.every((value) => question.options.some((o) => o.value === value));

/** The first question without an answer, if any. */
export function firstOpen({ questions, answers }: Interview): AskedQuestion | undefined {
  return questions.find((q) => !answers[q.id]);
}

/**
 * Saves an answer. When it changes something later questions were built on,
 * those questions go away and are worked out again. Their answers stay, so
 * nobody has to repeat what is still asked.
 */
export function withAnswer(interview: Interview, id: string, answer: Answer): Interview {
  const question = interview.questions.find((q) => q.id === id);
  if (!question) return interview;
  const answers = { ...interview.answers, [id]: answer };
  const same = JSON.stringify(interview.answers[id]) === JSON.stringify(answer);
  const laterGroups = interview.questions.some((q) => q.group > question.group);
  if (same || !laterGroups) return { ...interview, answers };
  return {
    answers,
    questions: interview.questions.filter((q) => q.group <= question.group),
    interviewDone: false,
  };
}

export function withGroup(interview: Interview, next: QuestionGroup): Interview {
  const group = (interview.questions.at(-1)?.group ?? 0) + 1;
  const known = new Set(interview.questions.map((q) => q.id));
  const added = next.questions.filter((q) => !known.has(q.id));
  // An old answer survives only if it still makes sense for the new question.
  const answers = { ...interview.answers };
  for (const q of added) if (answers[q.id] && !fits(q, answers[q.id])) delete answers[q.id];
  return {
    questions: [...interview.questions, ...added.map((q) => ({ ...q, group }))],
    answers,
    interviewDone: next.done || added.length === 0,
  };
}

/** Interviews are usually five questions long. Used before we know for sure. */
export const usualLength = ({ questions, interviewDone }: Interview): number =>
  interviewDone ? questions.length : Math.min(MAX_QUESTIONS, Math.max(5, questions.length + 1));
