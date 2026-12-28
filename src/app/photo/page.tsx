import { titled } from "@/i18n/server";
import { PhotoScreen } from "@/screens/photo-screen";

export const generateMetadata = titled("photo");

export default function Page() {
  return <PhotoScreen />;
}
