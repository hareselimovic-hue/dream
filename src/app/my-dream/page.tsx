import { titled } from "@/i18n/server";
import { DreamScreen } from "@/screens/dream-screen";

export const generateMetadata = titled("dream");

export default function Page() {
  return <DreamScreen />;
}
