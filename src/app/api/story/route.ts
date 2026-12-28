import { writeStory } from "@/modules/ai/engine";
import { answer, contextInput } from "@/modules/ai/http";

/** Room for one retry when a model is configured. */
export const maxDuration = 110;

export function POST(request: Request) {
  return answer(request, contextInput, ({ context, exchanges }) => writeStory(context, exchanges));
}
