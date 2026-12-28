import type { Locale } from "@/i18n/locale";

/** Words a goal can contain, with the Bosnian cases that sentences need. */

export const LANGUAGES: Record<string, { match: RegExp; en: string; bs: string; samples?: boolean }> = {
  italian: { match: /\b(italian\b|italijansk|talijansk)/, en: "Italian", bs: "italijanski" },
  english: { match: /\b(english\b|englesk)/, en: "English", bs: "engleski" },
  german: { match: /\b(german\b|njemack|nemack)/, en: "German", bs: "njemački" },
  spanish: { match: /\b(spanish\b|spansk)/, en: "Spanish", bs: "španski" },
  french: { match: /\b(french\b|francusk)/, en: "French", bs: "francuski" },
  turkish: { match: /\b(turkish\b|tursk)/, en: "Turkish", bs: "turski" },
  arabic: { match: /\b(arabic\b|arapsk)/, en: "Arabic", bs: "arapski" },
  japanese: { match: /\b(japanese\b|japansk)/, en: "Japanese", bs: "japanski" },
  portuguese: { match: /\b(portuguese\b|portugalsk)/, en: "Portuguese", bs: "portugalski" },
  russian: { match: /\b(russian\b|rusk)/, en: "Russian", bs: "ruski" },
  chinese: { match: /\b(chinese\b|mandarin\b|kinesk)/, en: "Chinese", bs: "kineski" },
  korean: { match: /\b(korean\b|korejsk)/, en: "Korean", bs: "korejski" },
  swedish: { match: /\b(swedish\b|svedsk)/, en: "Swedish", bs: "švedski" },
  dutch: { match: /\b(dutch\b|holandsk|nizozemsk)/, en: "Dutch", bs: "holandski" },
  greek: { match: /\b(greek\b|grck)/, en: "Greek", bs: "grčki" },
  bosnian: { match: /\b(bosnian\b|bosansk)/, en: "Bosnian", bs: "bosanski" },
};

export const INSTRUMENTS: Record<string, { match: RegExp; article: string; en: string; nom: string; acc: string }> = {
  piano: { match: /\b(piano|klavir)/, article: "a ", en: "piano", nom: "klavir", acc: "klavir" },
  guitar: { match: /\b(guitar|gitar)/, article: "a ", en: "guitar", nom: "gitara", acc: "gitaru" },
  violin: { match: /\b(violin)/, article: "a ", en: "violin", nom: "violina", acc: "violinu" },
  drums: { match: /\b(drums?\b|bubnj)/, article: "", en: "drums", nom: "bubnjevi", acc: "bubnjeve" },
  accordion: { match: /\b(accordion|harmonik)/, article: "an ", en: "accordion", nom: "harmonika", acc: "harmoniku" },
  saxophone: { match: /\b(saxophone|sax\b|saksofon)/, article: "a ", en: "saxophone", nom: "saksofon", acc: "saksofon" },
  flute: { match: /\b(flute|flaut)/, article: "a ", en: "flute", nom: "flauta", acc: "flautu" },
  cello: { match: /\b(cello|violoncel|celo\b)/, article: "a ", en: "cello", nom: "violončelo", acc: "violončelo" },
  ukulele: { match: /\bukulele/, article: "a ", en: "ukulele", nom: "ukulele", acc: "ukulele" },
};

export interface Venue {
  match: RegExp;
  en: string;
  nom: string;
  acc: string;
  gen: string;
  loc: string;
  feminine?: boolean;
  /** Serves food or drink, which brings its own rules and questions. */
  food?: boolean;
}

export const VENUES: Record<string, Venue> = {
  restaurant: { match: /\b(restaurant|restoran|bistro|pizzeri|picerij|cevabdzinic|asciinic|buregdzinic|gostion)/, en: "restaurant", nom: "restoran", acc: "restoran", gen: "restorana", loc: "restoranu", food: true },
  cafe: { match: /\b(cafe|coffee ?(shop|house|bar)|kafic|kafan|kafeteri|slasticarn|tea ?house|cajdzinic)/, en: "café", nom: "kafić", acc: "kafić", gen: "kafića", loc: "kafiću", food: true },
  bakery: { match: /\b(bakery|pekar)/, en: "bakery", nom: "pekara", acc: "pekaru", gen: "pekare", loc: "pekari", feminine: true, food: true },
  bar: { match: /\b(wine bar|bar\b|pub\b|food truck)/, en: "bar", nom: "bar", acc: "bar", gen: "bara", loc: "baru", food: true },
  salon: { match: /\b(salon|barber|frizer|beauty)/, en: "salon", nom: "salon", acc: "salon", gen: "salona", loc: "salonu" },
  studio: { match: /\b(studio|gym\b|teretan|atelje)/, en: "studio", nom: "studio", acc: "studio", gen: "studija", loc: "studiju" },
  guesthouse: { match: /\b(hostel|hotel|guest ?house|bed and breakfast|b&b|pansion|motel)/, en: "guesthouse", nom: "pansion", acc: "pansion", gen: "pansiona", loc: "pansionu" },
  shop: { match: /\b(shop\b|store\b|boutique|bookshop|prodavnic|trgovin|radnj|butik|knjizar|cvjecar|dućan|ducan)/, en: "shop", nom: "prodavnica", acc: "prodavnicu", gen: "prodavnice", loc: "prodavnici", feminine: true },
};

export function findSubject(table: Record<string, { match: RegExp }>, text: string): string | undefined {
  return Object.keys(table).find((id) => table[id].match.test(text));
}

/** "Italian" / "italijanski", and "in Italian" / "na italijanskom". */
export function languageName(id: string | undefined, locale: Locale) {
  const found = id ? LANGUAGES[id] : undefined;
  if (!found) {
    return locale === "bs"
      ? { name: "jezik", inIt: "na tom jeziku" }
      : { name: "the language", inIt: "in the language" };
  }
  return locale === "bs"
    ? { name: found.bs, inIt: `na ${found.bs.replace(/i$/, "om")}` }
    : { name: found.en, inIt: `in ${found.en}` };
}
