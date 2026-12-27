import { QUESTIONS } from "./bank";
import type { Answers, AnswerValue, Question, QuestionContext } from "./types";

/** Questions that apply right now. The list grows and shrinks with the answers. */
export function activeQuestions(ctx: QuestionContext): Question[] {
  return QUESTIONS.filter((q) => !q.when || q.when(ctx));
}

export function isAnswered(answers: Answers, id: string): boolean {
  // An empty string or list means "skipped", which counts as answered.
  return answers[id] !== undefined;
}

export function firstUnanswered(ctx: QuestionContext): Question | undefined {
  return activeQuestions(ctx).find((q) => !isAnswered(ctx.answers, q.id));
}

export function isComplete(ctx: QuestionContext): boolean {
  return firstUnanswered(ctx) === undefined;
}

/** 0 to 1. Drives how much of the picture is in focus. */
export function progress(ctx: QuestionContext): number {
  const active = activeQuestions(ctx);
  return active.filter((q) => isAnswered(ctx.answers, q.id)).length / active.length;
}

/** Stores an answer and drops answers to questions that no longer apply. */
export function withAnswer(
  ctx: QuestionContext,
  id: string,
  value: AnswerValue,
): Answers {
  let answers: Answers = { ...ctx.answers, [id]: value };
  // Repeat until stable: removing one answer can hide a further question.
  for (;;) {
    const ids = new Set(
      activeQuestions({ category: ctx.category, answers }).map((q) => q.id),
    );
    const kept = Object.fromEntries(
      Object.entries(answers).filter(([key]) => ids.has(key)),
    );
    if (Object.keys(kept).length === Object.keys(answers).length) return answers;
    answers = kept;
  }
}

export function answerLabels(answers: Answers, id: string): string[] {
  const question = QUESTIONS.find((q) => q.id === id);
  const value = answers[id];
  if (!question || value === undefined) return [];
  if (question.kind === "text") return value ? [String(value)] : [];
  const values = Array.isArray(value) ? value : [value];
  return question.options
    .filter((o) => values.includes(o.value))
    .map((o) => o.label);
}
