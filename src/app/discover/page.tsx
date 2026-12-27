import type { Metadata } from "next";
import { Suspense } from "react";
import { DiscoverScreen } from "@/screens/discover-screen";

export const metadata: Metadata = { title: "Questions" };

export default function DiscoverPage() {
  return (
    <Suspense fallback={<main className="min-h-svh" aria-busy="true" />}>
      <DiscoverScreen />
    </Suspense>
  );
}
