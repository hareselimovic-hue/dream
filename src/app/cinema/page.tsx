import type { Metadata } from "next";
import { CinemaScreen } from "@/screens/cinema-screen";

export const metadata: Metadata = { title: "Cinema" };

export default function CinemaPage() {
  return <CinemaScreen />;
}
