import { findPictures } from "@/modules/ai/engine";
import { answer, picturesInput } from "@/modules/ai/http";

export const maxDuration = 60;

export function POST(request: Request) {
  return answer(request, picturesInput, ({ locale, scenes }) => findPictures(scenes, locale));
}
