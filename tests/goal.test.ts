import { describe, expect, it } from "vitest";
import { CATEGORIES } from "@/modules/goal-discovery/categories";
import { guessCategory, needsSupport, toDreamTitle, toSecondPerson } from "@/modules/goal-discovery/goal";

describe("goal discovery", () => {
  it.each(CATEGORIES.map((c) => [c.example, c.id]))("puts “%s” under %s", (example, id) => {
    expect(guessCategory(example)).toBe(id);
  });

  it.each([
    ["I want to open my own bakery.", "Open your own bakery"],
    ["Someday, I'd love to sail around the world", "Sail around the world"],
    ["My dream is to feel like I'm enough for my kids", "Feel like you're enough for your kids"],
    ["Become a U.S. senator. It matters to me.", "Become a U.S. senator"],
    ["Živjeti pored mora", "Živjeti pored mora"],
  ])("titles “%s”", (goal, title) => {
    expect(toDreamTitle(goal)).toBe(title);
  });

  it("shortens long goals at a word", () => {
    const title = toDreamTitle("I want to " + "walk very slowly ".repeat(12));
    expect(title.length).toBeLessThanOrEqual(73);
    expect(title).toMatch(/\w…$/);
  });

  it("leaves words that merely contain pronouns alone", () => {
    expect(toSecondPerson("learn mythology in Miami")).toBe("learn mythology in Miami");
  });

  it("notices when someone needs help instead of a film", () => {
    expect(needsSupport("I want to die")).toBe(true);
    expect(needsSupport("I want to learn to dye wool")).toBe(false);
  });
});
