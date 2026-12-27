import { expect, test } from "@playwright/test";
import { answerAll, enterGoal, expectNoSidewaysScroll, watch } from "./helpers";

test("the whole journey, from landing page to film", async ({ page }) => {
  const problems = watch(page);
  await page.goto("/");
  await expectNoSidewaysScroll(page);
  if (test.info().project.name !== "small-phone") {
    await expect(page.getByRole("button", { name: "See an example" })).toBeInViewport({ ratio: 1 });
  }
  await page.getByRole("link", { name: "Start with your dream" }).first().click();
  await page.waitForURL("**/start");
  await expectNoSidewaysScroll(page);

  await enterGoal(page, "I want to open my own bakery near the sea");
  await answerAll(page);

  await page.waitForURL("**/photo");
  await expectNoSidewaysScroll(page);
  await page.getByRole("button", { name: "Continue without a photo" }).click();
  await expect(page.getByText("Prototype: no AI is running yet")).toBeVisible();

  await page.waitForURL("**/vision", { timeout: 15_000 });
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Open your own bakery near the sea");
  await expect(page.getByText("Sample image, not generated for you")).toHaveCount(4);
  await expectNoSidewaysScroll(page);
  // Every scene picture really arrives.
  for (const heading of await page.getByRole("heading", { level: 2 }).all()) {
    await heading.scrollIntoViewIfNeeded();
  }
  await expect
    .poll(() =>
      page.locator("main img").evaluateAll((all) => all.every((i) => (i as HTMLImageElement).naturalWidth > 0)),
    )
    .toBe(true);

  await page.getByRole("link", { name: "Open your Blueprint" }).click();
  await page.waitForURL("**/blueprint");
  await expect(page.getByText("Sample plan, built from your answers and a template")).toBeVisible();
  for (const title of [
    "Start this week",
    "Where you are today",
    "Is the timing realistic?",
    "The way there",
    "What you’ll need",
    "What could get in the way",
    "Other ways to get there",
  ]) {
    await expect(page.getByRole("heading", { name: title })).toBeVisible();
  }
  await expect(page.getByTestId("timeline").locator("> li")).toHaveCount(5);
  await expectNoSidewaysScroll(page);

  // Ticked steps survive a reload.
  await page.getByRole("checkbox").first().check();
  await expect(page.getByText("1 of 3 done.")).toBeVisible();
  await page.reload();
  await expect(page.getByRole("checkbox").first()).toBeChecked();

  await page.getByRole("link", { name: "Watch your film" }).click();
  await page.waitForURL("**/cinema");
  await expectNoSidewaysScroll(page);
  const position = page.getByRole("slider");
  await page.getByRole("button", { name: "Play", exact: true }).click();
  await expect
    .poll(async () => Number(await position.inputValue()), { timeout: 12_000 })
    .toBeGreaterThan(5500);
  await expect(page.getByTestId("film").getByText(/It’s early/)).toBeVisible();
  await page.getByRole("button", { name: "Pause" }).click();
  const paused = await position.inputValue();
  await page.waitForTimeout(300);
  expect(await position.inputValue()).toBe(paused);

  // It ends on the first step, and can be watched again.
  await position.fill(String(await position.getAttribute("max")));
  await expect(page.getByText(/Your first step is real/)).toBeVisible();
  await page.getByRole("button", { name: "Play again" }).click();
  await expect.poll(async () => Number(await position.inputValue())).toBeLessThan(5000);

  expect(problems).toEqual([]);
});
