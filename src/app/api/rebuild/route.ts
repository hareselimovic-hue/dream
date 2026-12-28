import { rebuild } from "@/modules/ai/engine";
import { answer, rebuildInput } from "@/modules/ai/http";

export function POST(request: Request) {
  return answer(request, rebuildInput, rebuild);
}
