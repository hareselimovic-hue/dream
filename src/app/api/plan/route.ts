import { writePlan } from "@/modules/ai/engine";
import { answer, planInput } from "@/modules/ai/http";

/** Room for one retry when a model is configured. */
export const maxDuration = 110;

export function POST(request: Request) {
  return answer(request, planInput, ({ context, exchanges, existingActionIds }) =>
    writePlan(context, exchanges, existingActionIds));
}
