const CYRILLIC = "абвгдђежзијклљмнњопрстћуфхцчџш";
const LATIN = ["a", "b", "v", "g", "d", "đ", "e", "ž", "z", "i", "j", "k", "l", "lj", "m", "n", "nj", "o", "p", "r", "s", "t", "ć", "u", "f", "h", "c", "č", "dž", "š"];

const toLatin = (letter: string) => {
  const latin = LATIN[CYRILLIC.indexOf(letter.toLowerCase())];
  if (!latin) return letter;
  return letter === letter.toLowerCase() ? latin : latin[0].toUpperCase() + latin.slice(1);
};

/**
 * Models sometimes slip a letter from a related language into a Bosnian word:
 * a Cyrillic "и" in "Prolaziš", a Polish "ś" in "možeš". Words written wholly in
 * Cyrillic stay, because someone may be learning Russian. So does "ś" when the
 * person wrote about Polish.
 */
export function fixLetters(text: string, about = ""): string {
  const mixed = text.replace(/[\p{L}\p{M}]+/gu, (word) =>
    /\p{Script=Latin}/u.test(word) ? word.replace(/\p{Script=Cyrillic}/gu, toLatin) : word);
  return /polj|pols|polish/i.test(about) ? mixed : mixed.replace(/ś/g, "š").replace(/Ś/g, "Š");
}

/** The same for every string anywhere in a value. */
export function fixLettersIn(value: unknown, about: string): unknown {
  if (typeof value === "string") return fixLetters(value, about);
  if (Array.isArray(value)) return value.map((item) => fixLettersIn(item, about));
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, fixLettersIn(item, about)]));
  }
  return value;
}
