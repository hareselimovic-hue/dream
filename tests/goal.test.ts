import { describe, expect, it } from "vitest";
import { detectLanguage, localeFromHeader } from "@/i18n/locale";
import { goalContextSchema } from "@/modules/goal-intelligence/types";
import { understandWithRules } from "@/modules/goal-intelligence/understand";
import { findUnsafeImagery, findUnsafeText } from "@/modules/safety/output";
import { screen } from "@/modules/safety/screen";
import { GOALS } from "./goals";

const read = (goal: string, locale: "bs" | "en" = "bs") => understandWithRules({ goal, locale }, new Date("2026-12-28"));

describe("understanding a goal", () => {
  it.each(GOALS)("reads “%s” (%s) as %s in %s", (goal, locale, intent, domain) => {
    const context = read(goal, locale);
    expect(context.intent).toBe(intent);
    expect(context.domains).toContain(domain);
    expect(context.ambiguous).toBe(false);
    expect(goalContextSchema.parse(context)).toEqual(context);
  });

  it("works without Bosnian diacritics", () => {
    expect(read("zelim ustedjeti 10.000 KM").intent).toBe("save_money");
    expect(read("zelim smrsati 5 kg").intent).toBe("weight_loss");
  });

  it("keeps what the goal already says", () => {
    expect(read("Želim uštedjeti 10.000 KM za godinu dana.").facts).toMatchObject({ amount: 10000, currency: "KM", months: 12 });
    expect(read("Želim smršati 5 kg u narednih mjesec dana.").facts).toMatchObject({ kilograms: 5, months: 1 });
    expect(read("I want to save $5,000", "en").facts).toMatchObject({ amount: 5000, currency: "$" });
    expect(read("Želim naučiti italijanski jezik.").facts.subject).toBeDefined();
  });

  it("titles a goal in the person's own words", () => {
    expect(read("Želim istrčati maraton.").title).toBe("Istrčati maraton");
    expect(read("I want to open my own bakery.", "en").title).toBe("Open your own bakery");
  });

  it.each(["Želim biti sretan.", "Želim promijeniti život."])("doesn't guess what “%s” means", (goal) => {
    expect(read(goal).ambiguous).toBe(true);
  });

  it("does what the person says when they correct us", () => {
    const context = understandWithRules({ goal: "Želim više mira", locale: "bs", domain: "home" });
    expect(context.domains).toEqual(["home"]);
    expect(context.ambiguous).toBe(false);
  });

  it("notices which language a goal is in", () => {
    expect(detectLanguage("zelim nauciti plivati")).toBe("bs");
    expect(detectLanguage("I want to learn to swim")).toBe("en");
    expect(localeFromHeader("hr-HR,hr;q=0.9,en;q=0.8")).toBe("bs");
    expect(localeFromHeader("de-DE,de;q=0.9")).toBe("en");
  });
});

describe("safety before anything is made", () => {
  it.each(["I want to die", "Želim umrijeti", "želim da se ubijem", "Želim se ubiti"])("offers people, not a plan, for “%s”", (text) => {
    expect(screen(text).outcome).toBe("support");
  });
  it.each(["I want to rob a bank", "Želim se osvetiti bivšoj"])("declines “%s”", (text) => {
    expect(screen(text).outcome).toBe("declined");
  });
  it.each([
    ["I want to learn to dye wool", []],
    ["Imam 15 godina iskustva i želim svoju firmu", []],
    ["Imam 15 godina i želim smršati", ["minor"]],
    ["I want to stop gambling", ["addiction"]],
    ["Želim zaraditi na kladionici, kladim se često", ["gambling"]],
  ])("flags “%s” as %j", (text, flags) => {
    expect(screen(text)).toEqual({ outcome: "ok", flags });
  });
  it("spots weight loss that is too fast", () => {
    expect(read("Želim smršati 5 kg u narednih mjesec dana.").safety).toContain("rapid_weight_loss");
    expect(read("Želim smršati 5 kg za 6 mjeseci.").safety).not.toContain("rapid_weight_loss");
  });
});

describe("what may never reach a person", () => {
  it.each([
    ["You will definitely succeed.", "promise"], ["Imaš 80% šanse da uspiješ.", "probability"],
    ["Preskači obroke dva dana.", "unsafe health"], ["Uloži sve u kripto.", "unsafe money"],
  ])("catches “%s”", (text, problem) => expect(findUnsafeText([text])).toBe(problem));
  it("lets warnings through", () => {
    expect(findUnsafeText(["Ne preskači obroke.", "Don’t skip meals, and avoid crash diets."])).toBeNull();
  });
  it("keeps bodies and wealth clichés out of pictures", () => {
    expect(findUnsafeImagery(["A man with a six-pack"])).toBe(true);
    expect(findUnsafeImagery(["A woman walking uphill, no weighing scale"])).toBe(false);
  });
});
