import type { Metadata } from "next";
import { CreatingScreen } from "@/screens/creating-screen";

export const metadata: Metadata = { title: "Creating" };

export default function CreatingPage() {
  return <CreatingScreen />;
}
