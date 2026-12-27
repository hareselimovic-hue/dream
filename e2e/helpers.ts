import { expect, type Page } from "@playwright/test";

/** Collects anything a healthy page should never do. */
export function watch(page: Page) {
  const problems: string[] = [];
  page.on("pageerror", (error) => problems.push(`page error: ${error.message}`));
  page.on("console", (message) => {
    if (message.type() === "error") problems.push(`console: ${message.text()}`);
  });
  page.on("request", (request) => {
    const url = new URL(request.url());
    if (url.protocol.startsWith("http") && url.hostname !== "localhost") {
      problems.push(`left the app: ${request.url()}`);
    }
  });
  return problems;
}

export async function expectNoSidewaysScroll(page: Page) {
  const extra = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(extra, `sideways scroll on ${page.url()}`).toBeLessThanOrEqual(0);
}

export async function enterGoal(page: Page, goal: string, category?: string) {
  await page.goto("/start");
  await page.getByLabel("What do you dream of?").fill(goal);
  if (category) await page.getByText(category, { exact: true }).click();
  await page.getByRole("button", { name: "Continue" }).click();
  await page.waitForURL("**/discover");
}

/** Answers every remaining question with the option at `pick` (or the last one). */
export async function answerAll(page: Page, pick = 0) {
  for (let guard = 0; guard < 20; guard++) {
    const heading = page.getByRole("heading", { level: 1 });
    const before = await heading.textContent();
    if (before?.startsWith("Would you like")) return;
    await expectNoSidewaysScroll(page);
    const box = page.getByRole("textbox");
    const options = page.locator("main li button");
    if (await box.count()) {
      await box.fill("The door opening");
      await page.getByRole("button", { name: "Continue" }).click();
    } else {
      // Check before clicking: single answers move straight to the next question.
      const multi = (await page.getByText(/^Choose up to/).count()) > 0;
      const count = await options.count();
      await options.nth(Math.min(pick, count - 1)).click();
      if (multi) await page.getByRole("button", { name: "Continue" }).click();
    }
    await expect(heading).not.toHaveText(before!);
  }
  throw new Error("The questionnaire never ended");
}
