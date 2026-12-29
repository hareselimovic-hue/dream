import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import * as engine from "@/modules/ai/engine";
import * as registry from "@/modules/ai/registry";
import { pexelsSearch } from "@/modules/image-generation/pexels";
import type { FoundPhoto } from "@/modules/image-generation/types";
import { dream } from "./helpers";

const { scenes } = dream("Želim uzgajati pčele.").story.body;
const photo = (id: string, shows = "wooden beehives"): FoundPhoto => ({
  id, shows, src: `https://images.pexels.com/photos/${id}/a.jpeg`, width: 3000, height: 2000, credit: "Ana", creditUrl: "https://www.pexels.com/photo/1/",
});
const searches = { scenes: scenes.map((s) => ({ id: s.id, specific: `beehive ${s.id}`, broader: "bees" })) };
const pick = (...ids: string[]) => ({ scenes: scenes.map((s, i) => ({ id: s.id, photo: ids[i] ?? "" })) });

function model(...replies: unknown[]) {
  const inputs: string[] = [];
  vi.spyOn(registry, "getTextProvider").mockReturnValue({
    id: "stub",
    write: async ({ input }) => {
      inputs.push(input);
      return { value: replies[Math.min(inputs.length, replies.length) - 1], tokensIn: 1, tokensOut: 1 };
    },
  });
  return inputs;
}
const kinds = (images: { kind: string }[]) => images.map((i) => i.kind);

beforeEach(() => vi.spyOn(console, "info").mockImplementation(() => {}));
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("finding photos", () => {
  it("does nothing unless it is switched on", async () => {
    vi.stubEnv("IMAGE_PROVIDER", "");
    const inputs = model(searches);
    expect(await engine.findPictures(scenes, "bs")).toMatchObject({ searched: false });
    expect(inputs).toHaveLength(0);
    vi.stubEnv("IMAGE_PROVIDER", "pexels");
    vi.stubEnv("PEXELS_API_KEY", "");
    expect(() => registry.getPhotoSearch()).toThrow(/PEXELS_API_KEY/);
  });

  it("uses only photos the model chose from what was found, each once", async () => {
    vi.spyOn(registry, "getPhotoSearch").mockReturnValue(async () => [photo("1"), photo("2"), photo("3", "luxury villa")]);
    const inputs = model(searches, pick("1", "1", "invented"));
    const { images, searched } = await engine.findPictures(scenes, "bs");
    expect(searched).toBe(true);
    expect(images[0]).toMatchObject({ kind: "sample", credit: "Ana", alt: scenes[0].description });
    expect(kinds(images.slice(1))).toEqual(scenes.slice(1).map(() => "none"));
    expect(inputs[1]).not.toContain("luxury villa");
  });

  it("tries again another time when the search or the model is down", async () => {
    vi.spyOn(registry, "getPhotoSearch").mockReturnValue(async () => { throw new Error("down"); });
    model(searches);
    expect(await engine.findPictures(scenes, "bs")).toMatchObject({ searched: false });
    vi.spyOn(registry, "getTextProvider").mockReturnValue(null);
    expect(await engine.findPictures(scenes, "bs")).toMatchObject({ searched: false });
  });

  it("sends Pexels only the search words, and skips photos without a description", async () => {
    const fetched = vi.fn<(url: string) => Promise<Response>>(async () => Response.json({ photos: [
      { id: 7, width: 10, height: 20, url: "https://www.pexels.com/photo/7/", alt: "Bees", photographer: "Ana", src: { original: "https://images.pexels.com/photos/7/a.jpeg" } },
      { id: 8, width: 10, height: 20, url: "https://www.pexels.com/photo/8/", alt: "", photographer: "Ana", src: { original: "https://images.pexels.com/photos/8/a.jpeg" } },
    ] }));
    vi.stubGlobal("fetch", fetched);
    expect((await pexelsSearch("key")("wooden beehives")).map((p) => p.id)).toEqual(["7"]);
    expect(fetched.mock.calls[0][0]).toBe("https://api.pexels.com/v1/search?query=wooden+beehives&per_page=10");
  });
});
