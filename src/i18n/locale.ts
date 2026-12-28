/** To add a language: list it here, add src/i18n/messages/<id>.ts, and follow the type errors. */
export const LOCALES = ["bs", "en"] as const;
export type Locale = (typeof LOCALES)[number];

export const LOCALE_NAMES: Record<Locale, string> = { bs: "Bosanski", en: "English" };
export const LOCALE_COOKIE = "dream.locale";

export function isLocale(value: unknown): value is Locale {
  return LOCALES.includes(value as Locale);
}

/** First visit: neighbours who read Bosnian without effort get Bosnian. */
export function localeFromHeader(header: string | null): Locale {
  for (const part of (header ?? "").toLowerCase().split(",")) {
    const code = part.trim().slice(0, 2);
    if (["bs", "hr", "sr", "sh"].includes(code)) return "bs";
    if (code === "en") return "en";
  }
  return "en";
}

/** Lower case without diacritics, so "ustedjeti" and "uštedjeti" match alike. */
export function plain(text: string): string {
  return text
    .toLowerCase()
    .replace(/đ/g, "dj")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[’‘]/g, "'");
}

const BOSNIAN =
  /\b(zelim|zelio|zeljela|htio|htjela|volio|voljela|hocu|sanjam|moj|moja|moje|svoj\w*|biti|imati|postati|nauciti|otvoriti|kupiti|provoditi|istrcati|smrsati|ustedjeti|putovati|vise|bolj\w*|sam|se|sa|na|za|od|da|je|koji|godin\w*|mjesec\w*|jezik|posao|zivot\w*)\b/g;
/** Without "a" and "i", which are common Bosnian words too. */
const ENGLISH =
  /\b(want|would|like|love|to|the|an|my|own|of|in|for|with|and|be|become|learn|start|open|buy|run|get|more|better|year|years|month|months|job|life)\b/g;

/** Null when the text gives no clear answer, for example a single name. */
export function detectLanguage(text: string): Locale | null {
  if (/[čćšžđ]/i.test(text)) return "bs";
  const words = plain(text);
  const bs = words.match(BOSNIAN)?.length ?? 0;
  const en = words.match(ENGLISH)?.length ?? 0;
  if (bs === en) return null;
  return bs > en ? "bs" : "en";
}

const NUMBER_LOCALE: Record<Locale, string> = { bs: "de-DE", en: "en-US" };

export function formatNumber(value: number, locale: Locale): string {
  return new Intl.NumberFormat(NUMBER_LOCALE[locale], { maximumFractionDigits: 1 }).format(value);
}

const MONTHS_BS = [
  "januar", "februar", "mart", "april", "maj", "juni",
  "juli", "august", "septembar", "oktobar", "novembar", "decembar",
];

/** "March 2027" or "mart 2027". Browsers disagree on Bosnian month names. */
export function formatMonth(iso: string, locale: Locale): string {
  const date = new Date(iso);
  if (locale === "bs") return `${MONTHS_BS[date.getUTCMonth()]} ${date.getUTCFullYear()}.`;
  return new Intl.DateTimeFormat("en", { month: "long", year: "numeric", timeZone: "UTC" }).format(date);
}
