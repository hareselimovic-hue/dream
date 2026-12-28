import { nextQuestions } from "@/modules/ai/engine";
import { answer, contextInput } from "@/modules/ai/http";

export const maxDuration = 60;

export function POST(request: Request) {
  return answer(request, contextInput, ({ context, exchanges }) => nextQuestions(context, exchanges));
}
