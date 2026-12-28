import { understand } from "@/modules/ai/engine";
import { answer, goalInput } from "@/modules/ai/http";

export const maxDuration = 60;

export function POST(request: Request) {
  return answer(request, goalInput, understand);
}
