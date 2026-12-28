import { expect, type BrowserContext, type Page } from "@playwright/test";
import { bs } from "../src/i18n/messages/bs";
import { en } from "../src/i18n/messages/en";
import type { Locale } from "../src/i18n/locale";
import type { DreamProject } from "../src/modules/projects/types";

export const WORDS = { bs, en };

export async function speak(context: BrowserContext, locale: Locale) {
  await context.addCookies([{ name: "dream.locale", value: locale, domain: "localhost", path: "/" }]);
  return WORDS[locale];
}

/** Collects anything a healthy page should never do. */
export function watch(page: Page) {
  const problems: string[] = [];
  page.on("pageerror", (error) => problems.push(`page error: ${error.message}`));
  page.on("console", (message) => {
    if (message.type() === "error") problems.push(`console: ${message.text()}`);
  });
  page.on("request", (request) => {
    const url = new URL(request.url());
    if (url.protocol.startsWith("http") && url.hostname !== "localhost") problems.push(`left the app: ${request.url()}`);
  });
  return problems;
}

export async function expectNoSidewaysScroll(page: Page) {
  const extra = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(extra, `sideways scroll on ${page.url()}`).toBeLessThanOrEqual(0);
}

export async function enterGoal(page: Page, goal: string, locale: Locale) {
  const m = WORDS[locale];
  await page.goto("/start");
  await page.getByLabel(m.goal.question).fill(goal);
  await page.getByRole("button", { name: m.continue, exact: true }).click();
  await page.waitForURL("**/discover");
}

/** Answers every remaining question with the option at `pick` (or the last one). */
export async function answerAll(page: Page, locale: Locale, pick = 0) {
  const m = WORDS[locale];
  const heading = page.getByRole("heading", { level: 1 });
  for (let asked = 1; asked <= 7; asked++) {
    await expect(heading).toBeVisible();
    const before = await heading.textContent();
    await expectNoSidewaysScroll(page);
    const box = page.locator("main form textarea");
    if (await box.count()) {
      await box.fill(locale === "bs" ? "Trenutak kad sve utihne" : "The moment it all goes quiet");
      await page.getByRole("button", { name: m.continue, exact: true }).click();
    } else {
      const options = page.locator("main form li button[aria-pressed]");
      const many = (await page.locator("main form button[type=submit]").textContent()) !== m.skip
        || (await page.locator("main form > button.w-full[type=submit]").count()) > 0;
      await options.nth(Math.min(pick, (await options.count()) - 1)).click();
      if (many) await page.getByRole("button", { name: m.continue, exact: true }).click();
    }
    await expect(heading).not.toHaveText(before!);
    if (page.url().endsWith("/photo")) return asked;
  }
  throw new Error("The questionnaire never ended");
}

/** From a sentence to a finished dream, without a photo. */
export async function makeDream(page: Page, goal: string, locale: Locale, pick = 0) {
  await enterGoal(page, goal, locale);
  await answerAll(page, locale, pick);
  await page.getByRole("button", { name: WORDS[locale].photo.without }).click();
  await page.waitForURL("**/my-dream", { timeout: 15_000 });
}

export const savedDream = (page: Page): Promise<DreamProject> =>
  page.evaluate(() => {
    const { projects, currentId } = JSON.parse(localStorage.getItem("dream.projects.v2")!);
    return projects.find((p: { id: string }) => p.id === currentId);
  });
