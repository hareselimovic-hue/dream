import { beforeEach, expect, it, vi } from "vitest";

const V1 = "dream.projects.v1";
const V2 = "dream.projects.v2";
let saved: Map<string, string>;

beforeEach(() => {
  vi.resetModules();
  saved = new Map();
  const storage = {
    getItem: (k: string) => saved.get(k) ?? null,
    setItem: (k: string, v: string) => void saved.set(k, v),
    removeItem: (k: string) => void saved.delete(k),
  };
  vi.stubGlobal("window", { localStorage: storage, sessionStorage: storage, addEventListener() {}, removeEventListener() {} });
});

it("keeps sentences from the first prototype, but not their template plans", async () => {
  saved.set(V1, JSON.stringify({ currentId: "a", projects: [
    { id: "a", goal: "I want to learn the piano", title: "Learn the piano", answers: { stage: "idea" }, blueprint: {} },
    { id: "b", goal: "Example", isExample: true },
  ] }));
  const store = await import("@/modules/projects/store");
  store.openProject("a");
  const { projects } = JSON.parse(saved.get(V2)!);
  expect(projects).toHaveLength(1);
  expect(projects[0]).toMatchObject({ goal: "I want to learn the piano", answers: {}, questions: [], done: [] });
  expect(store.resumePath(projects[0])).toBe("/start?edit=1");
  expect(saved.has(V1)).toBe(false);
});

it("survives damaged storage", async () => {
  saved.set(V2, "{oops");
  const store = await import("@/modules/projects/store");
  expect(() => store.openProject("x")).not.toThrow();
});
