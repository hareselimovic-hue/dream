import { handleBrief } from "@/modules/ai/handle-brief";
import { getImageProvider, getStoryboardProvider } from "@/modules/ai/registry";
import type { Storyboard } from "@/modules/storyboard/types";

export function POST(request: Request) {
  return handleBrief(request, async (brief): Promise<Storyboard> => {
    const storyboardProvider = getStoryboardProvider();
    const drafts = await storyboardProvider.generate(brief);
    const images = await getImageProvider().generate(drafts);
    const moment = brief.answers.picture;
    return {
      source: storyboardProvider.id === "mock" ? "mock" : "ai",
      createdAt: new Date().toISOString(),
      scenes: drafts.map((draft, i) => ({ ...draft, image: images[i] })),
      userMoment: typeof moment === "string" && moment.trim() ? moment.trim() : null,
    };
  });
}
