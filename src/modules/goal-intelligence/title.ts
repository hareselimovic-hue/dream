import { plain } from "@/i18n/locale";

const EN_LEAD =
  /^\s*(?:(?:some ?day|one day|eventually)[,\s]+)?(?:(?:i(?:'|’)?d|i would)\s+(?:really\s+)?(?:like|love)\s+to|i\s+(?:really\s+)?(?:want|hope|wish|plan|dream|need)\s+to|i(?:'|’)?m\s+(?:hoping|planning|trying)\s+to|my\s+(?:dream|goal)\s+is\s+to|to)\s+/i;
/** Only leads that are followed by an infinitive: "da" clauses don't turn into titles. */
const BS_LEAD =
  /^\s*(?:jednog dana\s+)?(?:(?:stvarno|zaista|jako)\s+)?(?:želim|zelim|hoću|hocu|htio bih|htjela bih|htio\/la bih|volio bih|voljela bih|planiram|(?:moj(?:a)?\s+)?(?:san|cilj|želja|zelja)(?:\s+mi)?\s+je)\s+(?!da\b)/i;

const toYou = (text: string) =>
  text
    .replace(/\bmyself\b/gi, "yourself")
    .replace(/\bmine\b/gi, "yours")
    .replace(/\bmy\b/gi, "your")
    .replace(/\bi(?:'|’)m\b/gi, "you're")
    .replace(/\bi am\b/gi, "you are")
    .replace(/\bi(?:'|’)ve\b/gi, "you've")
    .replace(/\bi was\b/gi, "you were")
    .replace(/\bme\b/g, "you");

/**
 * "Želim istrčati maraton." becomes "istrčati maraton". Returns null when the
 * sentence doesn't start in a way we can safely rephrase.
 */
export function wish(goal: string, locale: "bs" | "en"): string | null {
  const first = goal.trim().split(/(?<=[^\s.\d]{2})[.!?](?:\s|$)|\n/)[0];
  const lead = locale === "bs" ? BS_LEAD : EN_LEAD;
  if (!lead.test(first)) return null;
  let rest = first.replace(lead, "").trim();
  if (locale === "bs") {
    // After the lead there has to be an infinitive, or "Želiš ..." won't read well.
    // or a plain object: "Želiš više samopouzdanja".
    const infinitive = /^(?:(?:se|ponovo|opet|konačno|napokon|bolje|više|manje|redovno|zdravije)\s+)?\p{L}+(ti|ći)(?!\p{L})/u;
    const object = /^(?:više|manje|bolj\p{L}+|nov\p{L}+|vlastit\p{L}+|mirn\p{L}+|zdrav\p{L}+)\s+\p{L}+/u;
    if (!infinitive.test(rest) && !object.test(rest)) return null;
    rest = rest.replace(/\bmoj(\p{L}*)/giu, "tvoj$1").replace(/\bmeni\b/g, "tebi");
  } else {
    rest = toYou(rest).replace(/\bi\b/g, "you");
  }
  rest = rest.replace(/[.,;:!?\s]+$/, "");
  if (rest.length > 72) {
    const cut = rest.slice(0, 72);
    rest = `${cut.slice(0, cut.lastIndexOf(" ")).replace(/[,;:\s]+$/, "")}…`;
  }
  return plain(rest).length > 2 ? rest : null;
}

export const capital = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);
