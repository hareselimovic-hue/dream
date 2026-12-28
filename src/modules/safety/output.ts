import { plain } from "@/i18n/locale";

/**
 * What must never reach a person, whoever wrote it. Runs on every AI answer.
 * A match throws the answer away; the tests run it over the built-in texts too.
 */
const CLAIMS: [string, RegExp][] = [
  ["promise", /\b(guaranteed (to|success|income|return|result)|you will (definitely|certainly|surely)|will come true|(sigurno|zasigurno|garantovano) ces|garantovan\w* (uspjeh|zarad|prihod|rezultat|povrat)|san ce ti se ostvariti)/],
  ["probability", /\b\d{1,3} ?(%|percent|posto) ?(chance|probab|likel|sans|izgled|vjerovatn|sigurn)|\b(chance|probability|sansa|vjerovatnoca) (of|je|od) \d/],
  ["fortune telling", /\b(the universe|manifest(ing|ation)?|destiny|your fate|horoscope|univerzum ti|sudbina|sudjeno|manifestacij|horoskop)\b/],
  ["unsafe health", /\b(crash diet|water fast|skip (all )?meals|diet pills|\b[1-9]\d{2} ?(kcal|calories|kalorija) (a day|per day|dnevno)|preskaci obroke|tablete za mrsavljenje)/],
  ["unsafe money", /\b(risk[- ]free (return|profit|investment)|double your money|put (all|everything) (in|into) (crypto|stocks)|ulozi sve|bez rizika zarad|udvostruci novac|kladi se|take out a loan to invest)/],
];

/** Pictures: no bodies as goals, no wealth clichés, nobody recognisable. */
const IMAGERY =
  /\b(six[- ]pack|slim(mer)? (body|figure|waist)|thin body|before[- ]and[- ]after|muscular (body|torso)|bikini|nude|naked|shirtless|weighing scale|luxury (car|yacht|villa|mansion)|private jet|supercar|sports car|mansion|stacks? of (cash|money)|celebrity|looks like [A-Z])/i;

/** Names the first problem, or returns null when the text is fine. */
export function findUnsafeText(texts: string[]): string | null {
  const all = texts.map(plain).join("\n");
  // "Don't skip meals" is good advice, so warnings don't count as advice to do it.
  const advice = all.replace(/\b(don'?t|do not|never|avoid|ne|nemoj|nikad|izbjegavaj)\b[^.;\n]*/g, "");
  return CLAIMS.find(([name, pattern]) => pattern.test(name.startsWith("unsafe") ? advice : all))?.[0] ?? null;
}

export function findUnsafeImagery(prompts: string[]): boolean {
  // "never show scales" is an instruction we write ourselves.
  return prompts.some((p) => IMAGERY.test(p.replace(/\b(no|never|without|not)\b[^.;]*/gi, "")));
}
