import { formatNumber, type Locale } from "@/i18n/locale";
import { extractFacts, parseMonths, parseNumber } from "@/modules/goal-intelligence/facts";
import { DOMAIN_DEFAULT, recognize } from "@/modules/goal-intelligence/recognize";
import { DOMAIN_IDS, type DomainId, type GoalContext, type IntentId, type SafetyFlag } from "@/modules/goal-intelligence/types";
import type { Exchange, Question } from "@/modules/questionnaire/types";
import type { Action, Assumption, Milestone, PlanBody } from "@/modules/roadmap/types";

/** A question, plus how it behaves in the sequence. */
export interface Slot extends Omit<Question, "options" | "kind"> {
  kind?: Question["kind"];
  options?: Question["options"];
  /** Later questions depend on this answer, so the group ends here. */
  pivot?: boolean;
}

export interface ScenePlan {
  /** Sample photograph that really shows this, or null when none does. */
  sample: string | null;
  title: string;
  description: string;
  caption: string;
}

export interface StoryPlan {
  title: string;
  narrative: string;
  /** Setting and recurring details. The shared film look is added later. */
  setting: string;
  scenes: ScenePlan[];
}

/**
 * Everything the built-in engine knows about one intent. A pack is a set of
 * functions of the person's own context, not a template: what it asks, plans
 * and shows changes with the goal and the answers.
 */
export interface Pack {
  intent: IntentId;
  /** Short neutral name, used when the goal can't be rephrased safely. */
  name(c: Ctx): string;
  slots(c: Ctx): (Slot | false | undefined)[];
  plan(c: Ctx): PlanBody;
  story(c: Ctx): StoryPlan;
}

/** For an ambiguous goal the first answer says which part of life it's about. */
export const AREA = "area";

/** Reads an ambiguous goal again once the person has told us the area. */
function clearedUp(goal: GoalContext, exchanges: Exchange[]): GoalContext {
  const answer = goal.ambiguous ? exchanges.find((e) => e.id === AREA) : undefined;
  if (!answer) return goal;
  const area = DOMAIN_IDS.find((id): id is DomainId => id === answer.values[0]);
  const intent = area && area !== "other"
    ? (recognize(goal.goal, area).intent ?? DOMAIN_DEFAULT[area])
    : answer.text ? recognize(`${goal.goal}. ${answer.text}`).intent : "custom";
  return { ...goal, intent, facts: { ...extractFacts(goal.goal, intent), ...goal.facts } };
}

export class Ctx {
  readonly goal: GoalContext;

  constructor(
    goal: GoalContext,
    readonly exchanges: Exchange[] = [],
    readonly loc: Locale = goal.locale,
  ) {
    this.goal = clearedUp(goal, exchanges);
  }

  /** The same context read in another language, for English image prompts. */
  in(locale: Locale): Ctx {
    return new Ctx(this.goal, this.exchanges, locale);
  }

  t = (en: string, bs: string): string => (this.loc === "bs" ? bs : en);

  get facts() {
    return this.goal.facts;
  }

  flag(...flags: SafetyFlag[]): boolean {
    return flags.some((f) => this.goal.safety.includes(f));
  }

  private find(id: string) {
    return this.exchanges.find((e) => e.id === id);
  }

  /** The chosen option, if the person picked one of ours. */
  pick(id: string): string | undefined {
    return this.find(id)?.values[0] ?? this.facts.implied?.[id];
  }

  is(id: string, ...values: string[]): boolean {
    const given = this.find(id)?.values ?? [this.facts.implied?.[id] ?? ""];
    return given.some((v) => values.includes(v));
  }

  /** What they typed themselves. */
  own(id: string): string | undefined {
    return this.find(id)?.text || undefined;
  }

  /** The answer as they saw it. */
  said(id: string): string | undefined {
    return this.find(id)?.said || undefined;
  }

  /** Their own words in the quotation marks of the language. */
  quote(text = ""): string {
    return this.t(`“${text}”`, `„${text}“`);
  }

  /** A number, from an option whose value is one or from typed text. */
  num(id: string): number | undefined {
    const typed = this.own(id);
    if (typed) return parseNumber(typed);
    const value = Number(this.pick(id));
    return this.pick(id) !== undefined && Number.isFinite(value) ? value : undefined;
  }

  /** From the goal, or from the "when" question. */
  get months(): number | undefined {
    if (this.facts.months) return this.facts.months;
    const typed = this.own("when");
    if (typed) return parseMonths(typed) ?? parseNumber(typed);
    const value = Number(this.pick("when"));
    return value > 0 ? value : undefined;
  }

  money(value: number): string {
    const n = formatNumber(Math.round(value), this.loc);
    const currency = this.facts.currency;
    if (!currency) return n;
    return /^[$£€]$/.test(currency) && this.loc === "en" ? `${currency}${n}` : `${n} ${currency}`;
  }

  /** "6 months", "6 mjeseci". */
  span(months: number): string {
    if (months < 1) return this.t("a couple of weeks", "par sedmica");
    if (months >= 24 && months % 12 === 0) {
      const y = months / 12;
      return this.t(`${y} years`, `${y} ${y < 5 ? "godine" : "godina"}`);
    }
    const n = Math.round(months);
    if (n === 12) return this.t("a year", "godinu dana");
    if (n === 1) return this.t("a month", "mjesec dana");
    const few = n % 10 >= 2 && n % 10 <= 4 && (n < 10 || n > 20);
    return this.t(`${n} months`, `${n} ${n % 10 === 1 && n !== 11 ? "mjesec" : few ? "mjeseca" : "mjeseci"}`);
  }
}

export const A = (id: string, title: string, how: string, why: string, doneWhen: string): Action => ({
  id, title, how, why, doneWhen,
});

export const M = (
  id: string, title: string, detail: string, doneWhen: string, indicator: string, actions: Action[],
): Milestone => ({ id, title, detail, doneWhen, indicator, actions });

export const known = (text: string): Assumption => ({ kind: "known", text });
export const estimate = (text: string): Assumption => ({ kind: "estimate", text });
export const assume = (text: string): Assumption => ({ kind: "assumption", text });

export const opts = (...pairs: [value: string, label: string][]) =>
  pairs.map(([value, label]) => ({ value, label }));

/** Asked only when the goal doesn't already contain a time. */
export function whenSlot(c: Ctx, prompt: string, months: number[]): Slot | false {
  if (c.facts.months) return false;
  return {
    id: "when",
    label: c.t("Time frame", "Rok"),
    prompt,
    options: [
      ...months.map((m) => ({ value: String(m), label: c.t(`Within ${c.span(m)}`, `Za ${c.span(m)}`) })),
      { value: "open", label: c.t("I’m not tied to a date", "Ne vežem se za datum") },
    ],
  };
}

/** The user's own picture of success. Feeds the story and the plan's finish line. */
export function momentSlot(c: Ctx, prompt: string, placeholder: string): Slot {
  return {
    id: "moment",
    label: c.t("Your moment", "Tvoj trenutak"),
    kind: "text",
    prompt,
    hint: c.t("One sentence is enough. You can skip this.", "Dovoljna je jedna rečenica. Možeš i preskočiti."),
    placeholder,
  };
}

/** Drops the lines whose condition was false. */
export const present = <T>(items: (T | false | null | undefined | "")[]): T[] => items.filter(Boolean) as T[];
