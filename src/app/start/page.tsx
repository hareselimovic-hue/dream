import { titled } from "@/i18n/server";
import { GoalScreen } from "@/screens/goal-screen";

export const generateMetadata = titled("start");

export default async function Page({ searchParams }: PageProps<"/start">) {
  const { example, edit } = await searchParams;
  const index = typeof example === "string" ? Number(example) : NaN;
  return <GoalScreen borrowed={Number.isInteger(index) ? index : null} edit={edit !== undefined} />;
}
