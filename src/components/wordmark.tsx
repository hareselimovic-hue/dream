"use client";

import Link from "next/link";
import { brand } from "@/config/brand";
import { useLocale } from "@/i18n/client";

export function Wordmark() {
  const { m } = useLocale();
  return (
    <Link
      href="/"
      aria-label={`${brand.name}, ${m.home}`}
      className="display inline-flex min-h-11 items-center text-[1.625rem]"
    >
      {brand.name}
    </Link>
  );
}
