import { handleBrief } from "@/modules/ai/handle-brief";
import { getBlueprintProvider } from "@/modules/ai/registry";

export function POST(request: Request) {
  return handleBrief(request, (brief) => getBlueprintProvider().generate(brief));
}
