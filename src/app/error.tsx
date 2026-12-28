"use client";

import { Nothing } from "@/components/with-project";
import { useLocale } from "@/i18n/client";

export default function ErrorPage() {
  const { m } = useLocale();
  return <Nothing title={m.empty.errorTitle} text={m.empty.errorText} href="/" action={m.continue} />;
}
