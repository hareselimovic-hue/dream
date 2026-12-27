import type { Metadata } from "next";
import { isCategoryId } from "@/modules/goal-discovery/categories";
import { GoalScreen } from "@/screens/goal-screen";

export const metadata: Metadata = { title: "Your dream" };

export default async function StartPage({ searchParams }: PageProps<"/start">) {
  const { category } = await searchParams;
  return <GoalScreen initialCategory={isCategoryId(category) ? category : null} />;
}
