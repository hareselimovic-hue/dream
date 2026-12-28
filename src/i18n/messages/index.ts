import type { Locale } from "../locale";
import { bs } from "./bs";
import { en, type Messages } from "./en";

export type { Messages };
export const MESSAGES: Record<Locale, Messages> = { bs, en };
