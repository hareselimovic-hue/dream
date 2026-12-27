import { describe, expect, it } from "vitest";
import { briefSchema } from "@/modules/ai/brief-schema";
import { CATEGORY_IDS } from "@/modules/goal-discovery/categories";
import { mockImageProvider } from "@/modules/image-generation/mock-provider";
import { EXAMPLE_BRIEF } from "@/modules/projects/example";
import { buildBlueprint } from "@/modules/roadmap/mock-provider";
import type { DreamBrief } from "@/modules/roadmap/types";
import { mockStoryboardProvider } from "@/modules/storyboard/mock-provider";
import type { Storyboard } from "@/modules/storyboard/types";
import { buildFilm } from "@/modules/video-rendering/build-film";
import { sampleShot } from "@/modules/video-rendering/sample";

const now = new Date("2026-12-31T22:00:00Z");
const brief = (patch: Partial<DreamBrief["answers"]>, category = EXAMPLE_BRIEF.category): DreamBrief =>
  ({ ...EXAMPLE_BRIEF, category, answers: { ...EXAMPLE_BRIEF.answers, ...patch } }) as DreamBrief;

async function storyboardFor(b: DreamBrief): Promise<Storyboard> {
  const drafts = await mockStoryboardProvider.generate(b);
  const images = await mockImageProvider.generate(drafts);
  return {
    source: "mock",
    createdAt: now.toISOString(),
    scenes: drafts.map((d, i) => ({ ...d, image: images[i] })),
    userMoment: "The door opening",
  };
}

describe("blueprint", () => {
  it("spaces milestones in order and ends on the target date", () => {
    for (const timeline of ["3", "6", "12", "24", "none"]) {
      const plan = buildBlueprint(brief({ timeline }), now);
      const dates = plan.milestones.map((m) => m.targetDate);
      expect(dates).toEqual([...dates].sort());
      expect(dates.at(-1)).toBe(plan.goal.targetDate);
    }
    // End of a long month must not skip into the month after.
    expect(buildBlueprint(brief({ timeline: "3" }), now).goal.targetDate).toBe("2027-03-01");
  });

  it("says when the timing is too tight, and only then", () => {
    expect(buildBlueprint(brief({ timeline: "3", hours: "2" }), now).assumptions.tight).toMatch(/tight/);
    expect(buildBlueprint(brief({ timeline: "24", hours: "15" }), now).assumptions.tight).toBeNull();
  });

  it("answers the obstacles the user named", () => {
    const plan = buildBlueprint(brief({ obstacles: ["duties"] }), now);
    expect(plan.obstacles[0].risk).toBe("Family or work duties");
  });

  it("starts differently for someone who stopped before", () => {
    const plan = buildBlueprint(brief({ stage: "stalled", stall_reason: "life" }), now);
    expect(plan.firstSteps[0].title).toBe("Write down why it stopped");
    expect(plan.obstacles.some((o) => o.risk.includes("as last time"))).toBe(true);
  });

  it("never drops a step that a later one refers to", () => {
    for (const stage of ["idea", "started", "stalled"]) {
      const titles = buildBlueprint(brief({ stage }), now).firstSteps.map((s) => s.title);
      expect(titles.indexOf("Write down ten names")).toBeGreaterThanOrEqual(0);
      expect(titles.indexOf("Message two of them")).toBeGreaterThan(titles.indexOf("Write down ten names"));
    }
  });

  it("works when every question was skipped", () => {
    for (const category of CATEGORY_IDS) {
      const plan = buildBlueprint({ ...EXAMPLE_BRIEF, category, answers: {} }, now);
      expect(plan.firstSteps).toHaveLength(3);
      expect(JSON.stringify(plan)).not.toMatch(/undefined|NaN/);
    }
  });
});

describe("film", () => {
  it.each(CATEGORY_IDS)("has no gap and no blank frame for %s", async (category) => {
    const b = brief({}, category);
    const film = buildFilm(b.title, await storyboardFor(b), buildBlueprint(b, now));
    for (let t = 1500; t < film.durationMs; t += 50) {
      const opaque = film.shots.some((s, i) => sampleShot(s, film.shots[i + 1], t).opacity > 0.999);
      expect(opaque, `t=${t}`).toBe(true);
    }
    expect(film.captions.some((c) => c.text === "“The door opening”")).toBe(true);
    expect(film.durationMs).toBeLessThanOrEqual(45_000);
  });
});

describe("request validation", () => {
  it("accepts the example and rejects junk", () => {
    expect(briefSchema.safeParse(EXAMPLE_BRIEF).success).toBe(true);
    expect(briefSchema.safeParse({ ...EXAMPLE_BRIEF, category: "astrology" }).success).toBe(false);
    expect(briefSchema.safeParse({ ...EXAMPLE_BRIEF, goal: "x".repeat(500) }).success).toBe(false);
  });
});
