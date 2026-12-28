import { titled } from "@/i18n/server";
import { CreatingScreen } from "@/screens/creating-screen";

export const generateMetadata = titled("creating");

export default function Page() {
  return <CreatingScreen />;
}
