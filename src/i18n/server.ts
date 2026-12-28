import "server-only";

import type { Metadata } from "next";
import { cookies, headers } from "next/headers";
import { isLocale, LOCALE_COOKIE, localeFromHeader, type Locale } from "./locale";
import { MESSAGES, type Messages } from "./messages";

/** The person's own choice first, then what their browser asks for. */
export async function getLocale(): Promise<Locale> {
  const chosen = (await cookies()).get(LOCALE_COOKIE)?.value;
  return isLocale(chosen) ? chosen : localeFromHeader((await headers()).get("accept-language"));
}

export async function getMessages(): Promise<Messages> {
  return MESSAGES[await getLocale()];
}

export const titled = (key: keyof Messages["titles"]) => async (): Promise<Metadata> => ({
  title: (await getMessages()).titles[key],
});
