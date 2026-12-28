import { plain } from "@/i18n/locale";
import { findSubject, INSTRUMENTS, LANGUAGES, VENUES } from "./subjects";
import type { Facts, IntentId } from "./types";

/** "10.000", "10,000", "10 000", "10k" and "10 hiljada" are all ten thousand. */
export function parseNumber(text: string): number | undefined {
  const match = plain(text).match(/(\d{1,3}(?:[ .,]\d{3})+|\d+(?:[.,]\d{1,2})?)\s*(k\b(?!m|g)|hiljad\w*|tisuc\w*|thousand|milion\w*|million)?/);
  if (!match) return undefined;
  const grouped = /^\d{1,3}(?:[ .,]\d{3})+$/.test(match[1]);
  const base = Number(grouped ? match[1].replace(/[ .,]/g, "") : match[1].replace(",", "."));
  const unit = match[2] ?? "";
  if (/^mil/.test(unit)) return base * 1e6;
  return unit ? base * 1000 : base;
}

const CURRENCIES: [RegExp, string][] = [
  [/\b(km|bam|konvertibiln\w*|maraka|marka)\b/, "KM"],
  [/€|\b(eur|euro?s?|eura|evra)\b/, "€"],
  [/\$|\b(usd|dollars?|dolar\w*)\b/, "$"],
  [/£|\b(gbp|pounds sterling|funti)\b/, "£"],
];
const NUMBER = String.raw`(?:\d{1,3}(?:[ .,]\d{3})+|\d+(?:[.,]\d{1,2})?)\s*(?:k\b|hiljad\w*|thousand|milion\w*|million)?`;

function findAmount(text: string): Pick<Facts, "amount" | "currency"> {
  const after = String.raw`(?:km|bam|maraka|€|eur\w*|evra|\$|usd|dollars?|dolar\w*|£|gbp|pounds)`;
  const match =
    // "km" after "run" is a distance, so callers drop amounts for running goals.
    text.match(new RegExp(`${NUMBER}\\s*${after}`)) ?? text.match(new RegExp(`[€$£]\\s*${NUMBER}`));
  if (match) {
    return { amount: parseNumber(match[0]), currency: CURRENCIES.find(([p]) => p.test(match[0]))?.[1] };
  }
  const bare = text.match(new RegExp(`(?:ustedje\\w*|stedje\\w*|save(?: up)?|put aside)\\s+(${NUMBER})`));
  return bare ? { amount: parseNumber(bare[1]) } : {};
}

const WORD_NUMBERS: Record<string, number> = {
  a: 1, an: 1, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, ten: 10,
  jedan: 1, jednu: 1, dva: 2, dvije: 2, tri: 3, cetiri: 4, pet: 5, sest: 6, deset: 10,
};

/** Months until the date the user gave, if they gave one. */
export function parseMonths(text: string, now = new Date()): number | undefined {
  const s = plain(text);
  const lead = String.raw`(?:in|within|over|under|next|za|u roku od|naredn\w*|sljedec\w*|iduc\w*|tokom|kroz|for)\s+(?:the next\s+|naredn\w*\s+|the\s+|next\s+)?`;
  const count = String.raw`(\d+(?:[.,]\d)?|${Object.keys(WORD_NUMBERS).join("|")})?\s*`;
  const unit = String.raw`(weeks?|sedmic\w*|nedjelj\w*|months?|mjesec\w*|mesec\w*|years?|godin\w*)`;
  // "30 years old" is an age, not a deadline.
  const match =
    s.match(new RegExp(`\\b${lead}${count}${unit}\\b(?!\\s+old)`)) ??
    s.match(/^\W*(\d+(?:[.,]\d)?|\w+)?\s*(weeks?|sedmic\w*|months?|mjesec\w*|years?|godin\w*)/);
  if (match) {
    const n = match[1] ? (WORD_NUMBERS[match[1]] ?? Number(match[1].replace(",", "."))) : 1;
    if (Number.isFinite(n) && n > 0) {
      if (/^(week|sedm|nedj)/.test(match[2])) return Math.max(0.5, Math.round((n / 4.33) * 2) / 2);
      return /^(year|god)/.test(match[2]) ? n * 12 : n;
    }
  }
  const month = now.getUTCMonth();
  if (/\b(do kraja godine|by the end of the year|this year|ove godine)\b/.test(s)) return Math.max(1, 12 - month);
  if (/\b(do ljeta|by (the )?summer|before (the )?summer)\b/.test(s)) return (5 - month + 12) % 12 || 12;
  return undefined;
}

const PLACE = String.raw`(\p{Lu}[\p{L}'-]+(?:\s+(?:\p{Lu}[\p{L}'-]+|and|i))*(?:\s+\p{Lu}[\p{L}'-]+)?)`;

function findPlace(goal: string): Pick<Facts, "place" | "placePhrase"> {
  const phrase = goal.match(new RegExp(`\\b(around|through|across|in|to|near|visit|u|na|po|kroz|oko|blizu|posjetiti|obići|vidjeti)\\s+(?:cijel\\p{L}+\\s+)?${PLACE}`, "u"));
  if (!phrase) return {};
  const place = phrase[2].replace(/\s+(and|i)$/, "");
  // Bosnian prepositions need the case that came with them, so keep the pair.
  const verb = /^(visit|posjetiti|obići|vidjeti)$/.test(phrase[1]);
  return { place, placePhrase: verb ? undefined : `${phrase[1]} ${place}` };
}

function findWho(s: string): Facts["who"] {
  if (/\b(djec|djet|sinom|sina|kcerk|cerk|kids?\b|child|sons?\b|daughter)/.test(s)) return "children";
  if (/\b(roditelj|mamom|tatom|majk|parents?\b|mum\b|mom\b|dad\b|mother|father)/.test(s)) return "parents";
  if (/\b(suprug|zenom|muzem|partner|wife|husband|girlfriend|boyfriend|djevojk|momk)/.test(s)) return "partner";
  if (/\b(porodic|obitelj|family)/.test(s)) return "family";
  return undefined;
}

/**
 * Answers already contained in the goal. "I want to sleep better" shouldn't be
 * followed by "Would you like to sleep better?"
 */
const IMPLIED: [IntentId, string, string, RegExp][] = [
  ["wellbeing", "focus", "sleep", /\b(spava|naspava|sleep|insomni|nesanic)/],
  ["wellbeing", "focus", "stress", /\b(stres|burnout|mirnij|calm|opusten|relax)/],
  ["wellbeing", "focus", "energy", /\b(energij|energy|umor|tired)/],
  ["wellbeing", "focus", "food", /\b(hran|jesti|eat)/],
  ["relationships", "kind", "friends", /\b(new friends|make friends|nov\w* prijatelj|prijateljstv)/],
  ["relationships", "kind", "love", /\b(find (love|a partner|someone)|ljubav|naci (partner|nekog)|dating|get married|ozeniti|udati)/],
  ["relationships", "kind", "repair", /\b(pomirit|reconcil|make up with|repair|mend|popravi\w* odnos)/],
  ["personal_growth", "where_shows", "speaking", /\b(public(ly)? speak|speak(ing)? in public|javn\w* (nastup|govor)|pred ljudima|speak up)/],
  ["personal_growth", "where_shows", "no", /\b(boundar|granic|say no|reci ne)\b/],
  ["personal_growth", "where_shows", "finish", /\b(procrastin|odlaga|zavrsi\w* (ono )?(sto|stvar)|finish what)/],
  ["personal_growth", "where_shows", "mornings", /\b(navik|habit|rutin|routine|wake up early|ranije usta)/],
  ["career_move", "move", "promotion", /\b(promot|unaprjed|unapred)/],
  ["career_move", "move", "first", /\b(first (real )?job|prvi posao)/],
  ["home_life", "part", "outside", /\b(garden|vrt|bast[aeu]|balkon|balcony|dvorist)/],
];

export function extractFacts(goal: string, intent: IntentId, now?: Date): Facts {
  const s = plain(goal);
  const facts: Facts = { months: parseMonths(goal, now), ...findPlace(goal) };

  if (intent === "run_event") {
    const km = s.match(/(\d+(?:[.,]\d+)?)\s*k(?:m\b|\b|ilomet)/);
    if (km) facts.distanceKm = Number(km[1].replace(",", "."));
    else if (/half|polumarat/.test(s)) facts.distanceKm = 21.1;
    else if (/marat/.test(s)) facts.distanceKm = 42.2;
  } else {
    Object.assign(facts, findAmount(s));
  }
  if (intent === "weight_loss") {
    const kg = s.match(/(\d+(?:[.,]\d+)?)\s*(kg|kil\w*)/);
    const lb = s.match(/(\d+(?:[.,]\d+)?)\s*(lbs?|pounds?)/);
    if (kg) facts.kilograms = Number(kg[1].replace(",", "."));
    else if (lb) facts.kilograms = Math.round(Number(lb[1]) * 0.4536 * 10) / 10;
  }
  if (intent === "learn_language") facts.subject = findSubject(LANGUAGES, s);
  if (intent === "learn_instrument") facts.subject = findSubject(INSTRUMENTS, s);
  if (intent === "open_venue") facts.subject = findSubject(VENUES, s);
  if (intent === "family_time" || intent === "relationships") facts.who = findWho(s);
  const implied = Object.fromEntries(
    IMPLIED.filter(([id, , , pattern]) => id === intent && pattern.test(s)).map(([, question, value]) => [question, value]),
  );
  if (Object.keys(implied).length > 0) facts.implied = implied;
  if (/\b(from scratch|from zero|beginner|od nule|pocetni[kc]|nikad)/.test(s)) facts.fromScratch = true;

  return Object.fromEntries(Object.entries(facts).filter(([, v]) => v !== undefined)) as Facts;
}
