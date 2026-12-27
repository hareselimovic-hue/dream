import Link from "next/link";
import { brand } from "@/config/brand";

export function Wordmark() {
  return (
    <Link
      href="/"
      aria-label={`${brand.name}, home`}
      className="display inline-flex min-h-11 items-center text-[1.625rem]"
    >
      {brand.name}
    </Link>
  );
}
