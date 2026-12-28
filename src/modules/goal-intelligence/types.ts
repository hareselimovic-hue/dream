import { z } from "zod";
import { LOCALES } from "@/i18n/locale";

/** Areas of life. Internal guidance: a goal can sit in several. */
export const DOMAIN_IDS = [
  "health", "finance", "career", "business", "personal", "education",
  "travel", "home", "project", "relationships", "other",
] as const;
export type DomainId = (typeof DOMAIN_IDS)[number];

/** What someone is actually trying to do. Finer than a domain. */
export const INTENT_IDS = [
  "fitness", "run_event", "weight_loss", "wellbeing",
  "save_money", "clear_debt", "buy_home",
  "open_venue", "start_business", "leadership", "career_move",
  "learn_language", "learn_instrument", "learn_skill",
  "travel", "family_time", "relationships", "personal_growth",
  "make_something", "home_life", "custom",
] as const;
export type IntentId = (typeof INTENT_IDS)[number];

export const SAFETY_FLAGS = [
  "rapid_weight_loss", "disordered_eating", "minor", "medical", "addiction",
  "gambling", "high_risk_money", "other_person",
] as const;
export type SafetyFlag = (typeof SAFETY_FLAGS)[number];

export const GOAL_MIN = 4;
export const GOAL_MAX = 280;

const short = z.string().trim().max(80);

/** Things the goal already states, so nobody is asked for them again. */
export const factsSchema = z.object({
  amount: z.number().positive().max(1e9).optional(),
  currency: z.string().trim().max(4).optional(),
  kilograms: z.number().positive().max(300).optional(),
  months: z.number().positive().max(600).optional(),
  distanceKm: z.number().positive().max(1000).optional(),
  /** "around Japan", "u Sarajevu": the user's own words, preposition included. */
  placePhrase: short.optional(),
  place: short.optional(),
  /** A language, an instrument or a type of venue, by id. */
  subject: short.optional(),
  who: z.enum(["children", "partner", "parents", "family"]).optional(),
  fromScratch: z.boolean().optional(),
  /** Answers the goal gives by itself, as question id and option value. */
  implied: z.record(z.string().max(40), z.string().max(40)).optional(),
});
export type Facts = z.infer<typeof factsSchema>;

/**
 * The one description of a dream that the questionnaire, the story and the plan
 * all read. Sharing it is what keeps them from contradicting each other.
 */
export const goalContextSchema = z.object({
  version: z.literal(2),
  source: z.enum(["rules", "ai"]),
  locale: z.enum(LOCALES),
  goal: z.string().trim().min(GOAL_MIN).max(GOAL_MAX),
  title: z.string().trim().min(1).max(120),
  /** One sentence, shown to the user so a misunderstanding surfaces early. */
  summary: z.string().trim().min(1).max(240),
  intent: z.enum(INTENT_IDS),
  /** Most relevant first. */
  domains: z.array(z.enum(DOMAIN_IDS)).min(1).max(3),
  facts: factsSchema,
  /** The goal can be read in several ways, so the first question clears it up. */
  ambiguous: z.boolean(),
  safety: z.array(z.enum(SAFETY_FLAGS)).max(8),
});
export type GoalContext = z.infer<typeof goalContextSchema>;
