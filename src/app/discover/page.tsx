import { Suspense } from "react";
import { titled } from "@/i18n/server";
import { DiscoverScreen } from "@/screens/discover-screen";

export const generateMetadata = titled("discover");

export default function Page() {
  return (
    <Suspense>
      <DiscoverScreen />
    </Suspense>
  );
}
