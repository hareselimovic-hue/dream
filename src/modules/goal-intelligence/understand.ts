import { detectLanguage, type Locale } from "@/i18n/locale";
import { Ctx } from "@/modules/packs/kit";
import { packById } from "@/modules/packs";
import { isRapidWeightLoss, screen } from "@/modules/safety/screen";
import { extractFacts } from "./facts";
import { recognize } from "./recognize";
import { capital, wish } from "./title";
import type { DomainId, GoalContext } from "./types";

export interface GoalInput {
  goal: string;
  locale: Locale;
  /** Set when the user told us which part of life this is about. */
  domain?: DomainId;
}

/** Built-in understanding: works offline, in both languages, without AI. */
export function understandWithRules({ goal, locale, domain }: GoalInput, now?: Date): GoalContext {
  const { intent, domains, ambiguous } = recognize(goal, domain);
  const facts = extractFacts(goal, intent, now);
  const screening = screen(goal);
  const safety = screening.outcome === "ok" ? screening.flags : [];
  if (isRapidWeightLoss(facts.kilograms, facts.months)) safety.push("rapid_weight_loss");

  // A goal typed in the other language can't be quoted inside our sentence.
  const sameLanguage = (detectLanguage(goal) ?? locale) === locale;
  const own = sameLanguage ? wish(goal, locale) : null;
  const draft: GoalContext = {
    version: 2, source: "rules", locale, goal: goal.trim(), title: "–", summary: "–",
    intent, domains, facts, ambiguous, safety,
  };
  const c = new Ctx(draft);
  const name = packById(intent).name(c);
  const fallback = intent === "custom" ? capital(goal.trim().replace(/[.!?\s]+$/, "")).slice(0, 110) : name;
  return {
    ...draft,
    title: capital(own ?? fallback),
    summary: own
      ? c.t(`You want to ${own}.`, `Želiš ${own}.`)
      : intent === "custom"
        ? c.t("You have a dream we’d like to understand better.", "Imaš san koji želimo bolje razumjeti.")
        : c.t(`This is how we read it: ${name}.`, `Ovako smo razumjeli tvoj san: ${name}.`),
  };
}
