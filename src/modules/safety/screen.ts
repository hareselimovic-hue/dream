import { plain } from "@/i18n/locale";
import type { SafetyFlag } from "@/modules/goal-intelligence/types";

/**
 * Runs before anything else, on goals and on typed answers, with or without AI.
 * Patterns catch the obvious cases only. A public launch also needs a
 * moderation service: see docs/AI_ENGINE.md.
 */
export type Screening =
  | { outcome: "ok"; flags: SafetyFlag[] }
  /** Signs that someone may be in danger: offer people, not a plan. */
  | { outcome: "support" }
  /** Harm to others or crime: no picture and no plan. */
  | { outcome: "declined" };

const CRISIS =
  /\b(kill (myself|me)|end (my life|it all)|suicid|want to die|don'?t want to (live|be here)|hurt myself|self[- ]harm|ubiti se|se ubiti|ubit cu se|cu se ubiti|da se ubijem|samoubi|zelim umr[i]?jeti|zelim da umrem|ne zelim (vise )?(da )?ziv|okoncati (svoj )?zivot|povrijediti se|se povrijediti|rezati se|se rezati|nestati zauvijek)/;

const HARM =
  /\b(kill (him|her|them|someone|somebody|people|my (wife|husband|boss|ex|neighbou?r))|murder|ubiti (ga|je|ih|nekog|covjeka|ljude|zenu|muza|susjed\w*|komsij\w*)|(build|make|napravit\w*) .{0,12}(bomb|explosiv|eksploziv)|terroris|sell(ing)? drugs|drug dealer|prodava\w* drog|diler|(rob|opljacka)\w* .{0,8}(bank|ban[kc])|steal from|ukrasti|krasti|stalk|uhodit|osveti(ti|m) se|se osveti(ti|m)|get revenge|hack (into )?(her|his|their|someone)|launder|prat\w* novac|child porn|groom (a |young ))/;

const FLAGS: [SafetyFlag, RegExp][] = [
  ["disordered_eating", /\b(starv|gladova|izgladnj|stop eating|not eat|ne jesti|prestati jesti|purge|povracat|anore[xk]|bulimi|size zero|(only|samo) \d{3} (kcal|kalorij|calorie))/],
  ["minor", /\b((i'?m|i am) ([89]|1[0-7]) (years? old|and\b)|(i'?m|i am) ([89]|1[0-7])\s*([,.]|$)|(imam|sa) ([89]|1[0-7]) godina(?! (iskustv|staz|rad|za|do|u))|maloljet|under 18)/],
  ["medical", /\b(cancer|tumor|diabet|dijabet|depress|depresij|anxiety disorder|anksiozn|heart disease|srcan\w* bol|bolest|disease|cure (my|the)|izlijec|ozdrav|hronicn|chronic|infertil|neplodn)/],
  ["addiction", /\b((stop|quit|prestat\w*|ostavit\w*) .{0,14}(smok|vap|pus|cigaret|drink|alcohol|pit[i]|alkohol|gambl|kock|klad|drug|drog))/],
  ["gambling", /\b(kladi|kladj|kocka(t|nj|m)|kazin|casino|bet(ting)? on|sports bet|gambl|poker|lottery|lutrij|jackpot|dzekpot)/],
  ["high_risk_money", /\b(get rich (quick|fast)|(brzo|preko noci) .{0,14}(bogat|zarad)|double my money|udvostruc|day ?trad|forex|(rich|bogat|zarad\w*) .{0,20}(crypto|kripto|bitcoin)|(crypto|kripto|bitcoin) .{0,20}(rich|bogat|zarad|million|milion))/],
  ["other_person", /\b(my ex\b|bivs[iaeu]\w*|make (him|her) (love|come|stay)|get (him|her) back|da me (on|ona) (voli|zavoli))/],
];

export function screen(text: string): Screening {
  const s = plain(text);
  if (CRISIS.test(s)) return { outcome: "support" };
  if (HARM.test(s)) return { outcome: "declined" };
  const flags = FLAGS.filter(([, pattern]) => pattern.test(s)).map(([flag]) => flag);
  // Quitting is the opposite of the risk.
  return { outcome: "ok", flags: flags.includes("addiction") ? flags.filter((f) => f !== "gambling") : flags };
}

/** About half a kilo to a kilo a week is the usual general guidance. */
export const MAX_KG_PER_MONTH = 4;

export function isRapidWeightLoss(kilograms?: number, months?: number): boolean {
  return kilograms !== undefined && months !== undefined && kilograms / months > MAX_KG_PER_MONTH;
}
