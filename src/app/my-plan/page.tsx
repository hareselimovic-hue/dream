import { titled } from "@/i18n/server";
import { PlanScreen } from "@/screens/plan-screen";

export const generateMetadata = titled("plan");

export default function Page() {
  return <PlanScreen />;
}
