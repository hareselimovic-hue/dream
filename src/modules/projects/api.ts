import type { Locale } from "@/i18n/locale";
import type { GoalContext } from "@/modules/goal-intelligence/types";
import type { GoalInput } from "@/modules/goal-intelligence/understand";
import type { Blocked, NextQuestions, Pictures, Rebuilt, Understood } from "@/modules/ai/engine";
import type { Answers, Exchange } from "@/modules/questionnaire/types";
import type { Plan } from "@/modules/roadmap/types";
import type { Story } from "@/modules/storyboard/types";

/**
 * Everything the browser sends to our server. Bodies are built field by field,
 * so nothing else on a project can slip in. Photos never appear here.
 */
async function post<T>(path: string, body: object, signal?: AbortSignal): Promise<T> {
  const response = await fetch(path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    signal,
  });
  if (!response.ok) throw new Error(`${path} answered ${response.status}`);
  return response.json() as Promise<T>;
}

export const api = {
  understand: ({ goal, locale, domain }: GoalInput) =>
    post<Understood | Blocked>("/api/understand", { goal, locale, domain }),
  questions: (context: GoalContext, exchanges: Exchange[]) =>
    post<NextQuestions | Blocked>("/api/questions", { context, exchanges }),
  story: (context: GoalContext, exchanges: Exchange[], signal?: AbortSignal) =>
    post<{ status: "ok"; story: Story } | Blocked>("/api/story", { context, exchanges }, signal),
  pictures: ({ scenes }: Story, locale: Locale, signal?: AbortSignal) =>
    post<Pictures>("/api/pictures", {
      locale,
      scenes: scenes.map(({ id, title, description, caption, imagePrompt }) => ({ id, title, description, caption, imagePrompt })),
    }, signal),
  plan: (context: GoalContext, exchanges: Exchange[], existingActionIds: string[], signal?: AbortSignal) =>
    post<{ status: "ok"; plan: Plan } | Blocked>("/api/plan", { context, exchanges, existingActionIds }, signal),
  rebuild: ({ goal, locale, domain, answers }: GoalInput & { answers: Answers }, signal?: AbortSignal) =>
    post<Rebuilt | Blocked>("/api/rebuild", { goal, locale, domain, answers }, signal),
};
