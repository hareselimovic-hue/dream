import type { CategoryId } from "./categories";

export const GOAL_MIN = 8;
export const GOAL_MAX = 280;

/**
 * Phase 1 stand-in for AI goal understanding: scores keywords per category.
 * The user always sees the guess and can change it.
 */
const KEYWORDS: Record<Exclude<CategoryId, "other">, RegExp> = {
  career:
    /\b(business|company|start-?up|shop|store|bakery|caf[eé]|restaurant|studio|agency|job|career|promot\w*|freelanc\w*|clients?|founder|become an?|manager|work as|salon|brand|sell\w*)\b/gi,
  lifestyle:
    /\b(house|home|flat|apartment|mortgage|debts?|sav(?:e|ing|ings)|retire\w*|financ\w*|money|invest\w*|garden|work less|slower|buy|move to)\b/gi,
  travel:
    /\b(travel\w*|trip|world|sail\w*|hik\w*|walk across|climb\w*|alps|cycle|road trip|backpack\w*|visit|island|camino|trek\w*|expedition|marathon)\b/gi,
  skills:
    /\b(learn\w*|speak|fluent\w*|language|piano|guitar|violin|degree|university|course|study\w*|exam|certificat\w*|code|coding|programming|sing\w*|dance|swim\w*|cook\w*)\b/gi,
  project:
    /\b(novel|book|write|album|film|documentary|podcast|build an?|restor\w*|exhibition|paint\w*|app|website|workshop|boat|renovat\w*|finish)\b/gi,
};

export function guessCategory(goal: string): CategoryId {
  let best: CategoryId = "other";
  let bestScore = 0;
  for (const [id, pattern] of Object.entries(KEYWORDS)) {
    const score = goal.match(pattern)?.length ?? 0;
    if (score > bestScore) {
      best = id as CategoryId;
      bestScore = score;
    }
  }
  return best;
}

const LEAD_IN =
  /^\s*(?:(?:some ?day|one day|eventually)[,\s]+)?(?:(?:i(?:'|’)?d|i would)\s+(?:really\s+)?(?:like|love)\s+to|i\s+(?:really\s+)?(?:want|hope|wish|plan|dream)\s+to|i(?:'|’)?m\s+(?:hoping|planning|trying)\s+to|i\s+dream\s+(?:of|about)|my\s+(?:dream|goal)\s+is\s+to|to)\s+/i;

/** Turns "I want to open my own bakery." into "open your own bakery". */
export function toSecondPerson(goal: string): string {
  return goal
    .replace(LEAD_IN, "")
    .replace(/\bmyself\b/gi, "yourself")
    .replace(/\bmine\b/gi, "yours")
    .replace(/\bmy\b/gi, "your")
    .replace(/\bi(?:'|’)m\b/gi, "you're")
    .replace(/\bi am\b/gi, "you are")
    .replace(/\bi(?:'|’)ve\b/gi, "you've")
    .replace(/\bi was\b/gi, "you were")
    .replace(/\bme\b/g, "you")
    .replace(/\bi\b/gi, "you")
    .trim();
}

/** A short title for the dream, taken from the user's own words. */
export function toDreamTitle(goal: string): string {
  const firstSentence = goal.trim().split(/(?<=[^\s.]{2})[.!?](?:\s|$)|\n/)[0];
  let title = toSecondPerson(firstSentence).replace(/[.,;:!?\s]+$/, "");
  if (title.length > 72) {
    const cut = title.slice(0, 72);
    title = cut.slice(0, cut.lastIndexOf(" ")).replace(/[,;:\s]+$/, "") + "…";
  }
  if (!title) title = goal.trim();
  return title.charAt(0).toUpperCase() + title.slice(1);
}

/**
 * Minimal placeholder for real moderation (see docs/AI_ENGINE.md). Dream must
 * never dramatise self-harm, so these messages are met with support instead.
 */
const CRISIS =
  /\b(kill (?:myself|me)|end (?:my life|it all)|suicid\w*|want to die|hurt myself|self[- ]harm)\b/i;

export function needsSupport(goal: string): boolean {
  return CRISIS.test(goal);
}
