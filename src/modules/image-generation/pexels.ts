import "server-only";

import { z } from "zod";
import type { FoundPhoto, PhotoSearch } from "./types";

const results = z.object({
  photos: z.array(z.object({
    id: z.number(),
    width: z.number(),
    height: z.number(),
    url: z.string(),
    alt: z.string().nullish(),
    photographer: z.string(),
    src: z.object({ original: z.string().startsWith("https://images.pexels.com/") }),
  })),
});

/** Free stock photographs. Only the search words leave our server. */
export function pexelsSearch(key: string): PhotoSearch {
  return async (words) => {
    const query = new URLSearchParams({ query: words, per_page: "10" });
    const response = await fetch(`https://api.pexels.com/v1/search?${query}`, {
      headers: { Authorization: key },
      signal: AbortSignal.timeout(8_000),
    });
    if (!response.ok) throw new Error(`Pexels answered ${response.status}`);
    return results.parse(await response.json()).photos.flatMap((p): FoundPhoto[] =>
      // Without a description nobody can tell whether it fits.
      p.alt?.trim()
        ? [{
            id: String(p.id), shows: p.alt.trim(), width: p.width, height: p.height,
            src: `${p.src.original}?auto=compress&cs=tinysrgb&w=2000`, credit: p.photographer, creditUrl: p.url,
          }]
        : []);
  };
}
