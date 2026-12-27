import type { Metadata } from "next";
import { PhotoScreen } from "@/screens/photo-screen";

export const metadata: Metadata = { title: "Your photo" };

export default function PhotoPage() {
  return <PhotoScreen />;
}
