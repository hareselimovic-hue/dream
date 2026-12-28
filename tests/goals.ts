import type { Locale } from "@/i18n/locale";
import type { DomainId, IntentId } from "@/modules/goal-intelligence/types";

/** The founder's acceptance goals, plus the same wishes in the other language. */
export const GOALS: [goal: string, locale: Locale, intent: IntentId, domain: DomainId][] = [
  ["Želim biti u boljoj fizičkoj spremi.", "bs", "fitness", "health"],
  ["Želim istrčati maraton.", "bs", "run_event", "health"],
  ["Želim smršati 5 kg u narednih mjesec dana.", "bs", "weight_loss", "health"],
  ["Želim uštedjeti 10.000 KM.", "bs", "save_money", "finance"],
  ["Želim otvoriti restoran.", "bs", "open_venue", "business"],
  ["Želim naučiti italijanski jezik.", "bs", "learn_language", "education"],
  ["Želim postati bolji lider.", "bs", "leadership", "career"],
  ["Želim provoditi više vremena sa porodicom.", "bs", "family_time", "relationships"],
  ["Želim kupiti svoju prvu nekretninu.", "bs", "buy_home", "finance"],
  ["I want to start my own business.", "en", "start_business", "business"],
  ["I want to travel around Japan.", "en", "travel", "travel"],
  ["I want to learn to play the piano.", "en", "learn_instrument", "education"],

  ["I want to get in better shape.", "en", "fitness", "health"],
  ["I want to run a marathon.", "en", "run_event", "health"],
  ["I want to save $5,000.", "en", "save_money", "finance"],
  ["I want to open a restaurant.", "en", "open_venue", "business"],
  ["I want to become a better leader.", "en", "leadership", "career"],
  ["I want to spend more time with my family.", "en", "family_time", "relationships"],
  ["I want to buy my first home.", "en", "buy_home", "finance"],
  ["Želim pokrenuti vlastiti biznis.", "bs", "start_business", "business"],
  ["Želim putovati po Japanu.", "bs", "travel", "travel"],
  ["Želim naučiti svirati klavir.", "bs", "learn_instrument", "education"],
];
