import { plain } from "@/i18n/locale";
import type { DomainId, IntentId } from "./types";

export const INTENT_DOMAIN: Record<IntentId, DomainId> = {
  fitness: "health", run_event: "health", weight_loss: "health", wellbeing: "health",
  save_money: "finance", clear_debt: "finance", buy_home: "home",
  open_venue: "business", start_business: "business",
  leadership: "career", career_move: "career",
  learn_language: "education", learn_instrument: "education", learn_skill: "education",
  travel: "travel", family_time: "relationships", relationships: "relationships",
  personal_growth: "personal", make_something: "project", home_life: "home", custom: "other",
};

/** Goals that always belong to a second area as well. */
const ALSO: Partial<Record<IntentId, DomainId>> = { buy_home: "finance" };

/** Used when we know the area of life but nothing more specific. */
export const DOMAIN_DEFAULT: Record<DomainId, IntentId> = {
  health: "wellbeing", finance: "save_money", career: "career_move", business: "start_business",
  personal: "personal_growth", education: "learn_skill", travel: "travel", home: "home_life",
  project: "make_something", relationships: "relationships", other: "custom",
};

const VENUE_WORDS =
  "restaurant|restoran|bistro|pizzeri|picerij|cevabdzinic|gostion|cafe|coffee|kafic|kafan|slasticarn|bakery|pekar|bar\\b|pub\\b|food truck|salon|barber|frizer|studio|gym\\b|teretan|atelje|hostel|hotel|guest ?house|pansion|shop\\b|store\\b|boutique|bookshop|prodavnic|trgovin|radnj|butik|knjizar|cvjecar|ducan";
const HOME_WORDS = "nekretnin|stan\\b|stana\\b|kuc[aue]|house|home\\b|flat\\b|apartment|condo|property";
const LANGUAGE_WORDS =
  "italian|italijansk|talijansk|english|englesk|german|njemack|nemack|spanish|spansk|french|francusk|turkish|tursk|arabic|arapsk|japanese|japansk|portuguese|portugalsk|russian|rusk|chinese|mandarin|kinesk|korean|korejsk|swedish|svedsk|dutch|holandsk|greek|grck|bosnian|bosansk|language|jezik";

/**
 * What each intent sounds like, in both languages, on text without diacritics.
 * Weights matter: "open an Italian restaurant" must not become a language course.
 */
const RULES: [IntentId, number, RegExp][] = [
  ["fitness", 4, /\b(fizick\w* (sprem|form|kondicij)|kondicij|u (boljoj |dobroj |top )?form[iu]\b|biti jac|ojacat|snazn|misic|in (better |good |great )?shape|get fit|be fit|fitter|fitness|stronger|muscle|stamina|work ?out|vjezba|trenirat|sklek|zgib|push-?ups?|pull-?ups?|physical(ly)? (fit|shape|condition))/],
  ["run_event", 6, /\b(marat[ho]?on|polumarat|half[- ]marathon|triat|ironman|istrcat|trcat[i ]|(run|finish) (a |my first )?(5|10|21|42) ?k|run (my first |a )?race|start running|poceti trcati)/],
  ["weight_loss", 6, /\b(smrsa|mrsavi|(izgubiti|skinuti|skinem) .{0,12}(kg|kil)|lose (some )?weight|lose \d+|weight loss|drop \d+ ?(kg|kil|pound|lb))/],
  ["wellbeing", 4, /\b(zdravij|zdravlj|zdrav[oi]\b|health|naspava|spavat|spavam|sleep|prestat\w* pusit|ostavit\w* cigaret|(stop|quit) (smoking|drinking|gambling|vaping)|prestat\w* (piti|kock|kladi)|manje stres|less stress|stress|burnout|vise energij|more energy|izlijec|ozdrav)/],
  ["save_money", 6, /\b(ustedj|ustedi|stedjet|stednj|save (up )?([\d$€£]|money|for|enough|a )|savings|emergency fund|put aside|staviti na stranu|skupiti (novac|novc|\d))/],
  ["save_money", 3, /\b(novac|novca|novc|money|financ|budzet|budget|bogat|rich\b|wealth|investi|invest|kripto|crypto|zarad\w* (na|vise)|kladi|kock(a|at)|kazin|casino|betting|gambl)/],
  ["clear_debt", 7, /\b(dugov|otplat|vratit\w* (dug|kredit|novac)|rijesit\w* (se )?dug|bez dug|debt|pay off|kredit\w* (otpl|zatvor)|zatvorit\w* kredit)/],
  ["buy_home", 7, new RegExp(`\\b(kupi|kupov|buy|own|purchase|vlastit|prv[iau])\\w*.{0,28}\\b(${HOME_WORDS})`)],
  ["open_venue", 8, new RegExp(`\\b(otvor|open|pokren|start|imati|own|run|vlastit|voditi)\\w*.{0,34}\\b(${VENUE_WORDS})`)],
  ["start_business", 5, /\b(biznis|business|firm[aeu]\b|kompanij|company|start-?up|preduzec|poduzetn|preduzetn|entrepreneur|freelanc|obrt\b|webshop|web shop|online (shop|store|prodavnic)|raditi za sebe|work for myself|be my own boss|svoj sef)/],
  ["leadership", 7, /\b(lider|leader|vodj[aeu]\b|rukovod|manage people|lead (a |my |the )?(team|people)|voditi (tim|ljude)|bolji (sef|menadz)|better (manager|boss))/],
  ["career_move", 4, /\b(posao|posla\b|poslu\b|karijer|career|job\b|promot|promotion|unaprjed|unapred|zaposl|work as|raditi kao|plat[au]\b|salary|raise\b|menadzer|manager|profesij|profession)/],
  // Named professions: "I want to be a doctor" is about work, not about happiness.
  ["career_move", 5, /\b(be|become|work as|biti|postati|postanem|raditi kao) (an? |the )?(?:\w+ )?(doctor|doktor|ljekar|pilot|nurse|medicinsk|teacher|nastavni|ucitelj|profesor|lawyer|advokat|engineer|inz[ei]njer|programer|developer|programmer|designer|dizajner|architect|arhitekt|psycholog|psiholog|vet\b|veterinar|journalist|novinar|actor|actress|glumac|glumic|firefighter|vatrogas|police|polica|scientist|naucni|chef\b|kuhar|photographer|fotograf|translator|prevodi|accountant|racunovod|electrician|elektricar|judge|sudij|dentist|stomatolog|zubar|pharmacist|farmaceut|vodic|tour guide|coach|trener|writer\b|flight attendant|stjuard)/],
  ["career_move", 3, /\b(become|postati|postanem) (an? )?(?!bolj|better)\w+/],
  ["learn_language", 7, new RegExp(`\\b(nauci|uciti|ucim|govori|pricat|learn|speak|study|master|improve|usavrsi|poboljsa|fluent|tecno)\\w*(?: \\w+){0,3}? (${LANGUAGE_WORDS})(?!\\w* (food|cuisine|cook|kuhinj|hran|jel))`)],
  ["learn_instrument", 7, /\b(svira|klavir|piano|gitar|guitar|violin|bubnj|drums?\b|harmonik|accordion|saksofon|saxophone|flaut|flute|cello|violoncel|ukulele|play an instrument|instrument)/],
  ["learn_skill", 4, /\b(nauci|uciti|learn|study|studi(j|r)|fakultet|univerzitet|university|degree|diplom|ispit|exam|course|kurs|certif|programir|programm|coding|to code|kuhat|kuhanj|cook|pliva|swim|fotograf|photograph|crtat|draw|ples|dance|vozack|driving|pjeva|sing\b|master'?s|doktor(at|ir)|phd)/],
  ["travel", 5, /\b(putova|putuj|put oko|travel|trip\b|obic[ie]|proputova|visit|posjeti|around the world|oko svijeta|backpack|camino|road trip|planinar|hik(e|ing)|trek|sail)/],
  ["family_time", 6, /\b((vremena|vrijeme|time) (sa|s|with) .{0,20}(porodic|obitelj|djec|djet|sin|kcer|cerk|roditelj|suprug|muz|zen|family|kids|child|son|daughter|parent|wife|husband|partner))/],
  ["family_time", 4, /\b(porodic|obitelj|family|bolji (otac|roditelj)|bolja (majka|mama)|better (parent|father|mother|dad|mum|mom)|djec[aou]|my kids|my children)/],
  ["relationships", 4, /\b(prijatelj|friend|partner|ljubav|find love|vez[aeu]\b|brak|marri|relationship|upoznat|dating|bivs|my ex\b|usamljen|lonely|pomirit|reconnect)/],
  ["personal_growth", 5, /\b(samopouzd|confiden|public speak|javn\w* nastup|disciplin|navik|habit|bolj[aei] osob|better person|hrabr|brave|stidlj|shy\b|organizovan|organized|procrastin|odlaga|(citati|procitati) vise|read more|speak up|postaviti granic|set boundaries|svoj mir|meditir|meditat)/],
  ["make_something", 5, /\b((napis|zavrs|objav|izda)\w* .{0,16}(knjig|roman|zbirk|pjesm)|(write|publish|finish) .{0,16}(book|novel|memoir|poem|screenplay|thesis)|album|snimi\w* .{0,14}(film|pjesm|album|podcast)|documentary|dokumentar|podcast|youtube|blog|(build|make|create|napravi|izradi|razvi)\w* .{0,18}(app|aplikacij|website|sajt|igr[iu]|game|namjestaj|furniture|boat|camac)|exhibition|izlozb|restor|restaurir)/],
  ["home_life", 6, /\b(renovir|preured|ured(iti|im) .{0,14}(stan|kuc|dom|sob|vrt|bast)|renovat|redecorat|garden|bast[aeu]\b|vrt\b|presel|move (to|out|abroad|near|by|closer)|selidb|vikendic|cabin|zivjeti (na|u|pored|blizu)|live (in|by|near|on|abroad)|(sagrad|izgrad|build)\w* .{0,14}(kuc|house|home|cabin))/],
];

export interface Recognition {
  intent: IntentId;
  domains: DomainId[];
  ambiguous: boolean;
}

const LEAD = /^\W*(i('d| would) (really )?(love|like)( to)?|volio bih|voljela bih)\b/;

/**
 * Reads the goal itself, never a category. `domain` comes from the user when
 * they correct us, and then only intents from that area count.
 */
export function recognize(goal: string, domain?: DomainId): Recognition {
  const text = plain(goal).replace(LEAD, "");
  const scores = new Map<IntentId, number>();
  for (const [intent, weight, pattern] of RULES) {
    if (domain && INTENT_DOMAIN[intent] !== domain) continue;
    if (pattern.test(text)) scores.set(intent, (scores.get(intent) ?? 0) + weight);
  }
  const ranked = [...scores].sort((a, b) => b[1] - a[1]);
  if (domain) {
    return { intent: ranked[0]?.[0] ?? DOMAIN_DEFAULT[domain], domains: [domain], ambiguous: false };
  }
  if (ranked.length === 0) return { intent: "custom", domains: ["other"], ambiguous: true };

  const domains: DomainId[] = [];
  for (const [intent, score] of ranked) {
    const d = INTENT_DOMAIN[intent];
    if (score >= 4 && !domains.includes(d)) domains.push(d);
  }
  if (domains.length === 0) domains.push(INTENT_DOMAIN[ranked[0][0]]);

  const also = ALSO[ranked[0][0]];
  if (also && !domains.includes(also)) domains.splice(1, 0, also);

  // Two strong readings from different parts of life: ask which comes first.
  const rival = ranked.find(([intent]) => INTENT_DOMAIN[intent] !== INTENT_DOMAIN[ranked[0][0]]);
  const joined = /\b(i|and|te|kao i|&)\b|,/.test(text);
  if (rival && joined && rival[1] >= 5 && ranked[0][1] - rival[1] <= 2) {
    return { intent: "custom", domains: domains.slice(0, 3), ambiguous: true };
  }
  return { intent: ranked[0][0], domains: domains.slice(0, 3), ambiguous: false };
}
