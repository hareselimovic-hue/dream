import type { Locale } from "@/i18n/locale";
import type { DomainId } from "./types";

/** Names people see, only when we ask or when they correct us. */
export const DOMAIN_LABELS: Record<DomainId, Record<Locale, string>> = {
  health: { en: "Health and fitness", bs: "Zdravlje i kondicija" },
  finance: { en: "Money and savings", bs: "Novac i štednja" },
  career: { en: "Work and leadership", bs: "Posao i liderstvo" },
  business: { en: "My own business", bs: "Vlastiti posao" },
  personal: { en: "Me and my habits", bs: "Ja i moje navike" },
  education: { en: "Learning something", bs: "Učenje i vještine" },
  travel: { en: "Travel and adventure", bs: "Putovanja i avantura" },
  home: { en: "Home and where I live", bs: "Dom i mjesto za život" },
  project: { en: "Something I want to make", bs: "Nešto što želim napraviti" },
  relationships: { en: "Family and people I love", bs: "Porodica i dragi ljudi" },
  other: { en: "Something else", bs: "Nešto drugo" },
};
