import type { Metadata } from "next";
import { BlueprintScreen } from "@/screens/blueprint-screen";

export const metadata: Metadata = { title: "Blueprint" };

export default function BlueprintPage() {
  return <BlueprintScreen />;
}
