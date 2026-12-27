import type { Blueprint, DreamBrief } from "@/modules/roadmap/types";
import type { Storyboard } from "@/modules/storyboard/types";

async function post<T>(path: string, brief: DreamBrief, signal?: AbortSignal): Promise<T> {
  const { goal, title, category, answers } = brief;
  const response = await fetch(path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    // Listed one by one so nothing else on the project can slip in.
    body: JSON.stringify({ goal, title, category, answers }),
    signal,
  });
  if (!response.ok) throw new Error(`${path} answered ${response.status}`);
  return response.json() as Promise<T>;
}

export async function generateDream(brief: DreamBrief, signal?: AbortSignal) {
  const [storyboard, blueprint] = await Promise.all([
    post<Storyboard>("/api/storyboard", brief, signal),
    post<Blueprint>("/api/blueprint", brief, signal),
  ]);
  return { storyboard, blueprint };
}
