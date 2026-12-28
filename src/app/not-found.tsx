"use client";

import { Nothing } from "@/components/with-project";
import { useLocale } from "@/i18n/client";

export default function NotFound() {
  const { m } = useLocale();
  return <Nothing title={m.empty.notFoundTitle} text={m.empty.notFoundText} href="/" action={m.continue} />;
}
