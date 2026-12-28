import { expect, test } from "@playwright/test";
import { answerAll, expectNoSidewaysScroll, speak, watch } from "./helpers";

const GOAL = { bs: "Želim naučiti italijanski jezik.", en: "I want to learn Italian." };

for (const locale of ["bs", "en"] as const) {
  test(`the whole journey in ${locale}`, async ({ page, context }) => {
    test.setTimeout(75_000);
    const m = await speak(context, locale);
    const problems = watch(page);
    await page.goto("/");
    await expect(page.locator("html")).toHaveAttribute("lang", locale);
    for (const line of m.promise) await expect(page.getByRole("heading", { level: 1 })).toContainText(line);
    await expectNoSidewaysScroll(page);
    await page.getByRole("link", { name: m.start }).first().click();
    await page.waitForURL("**/start");
    await expectNoSidewaysScroll(page);

    await page.getByLabel(m.goal.question).fill(GOAL[locale]);
    await page.getByRole("button", { name: m.continue, exact: true }).click();
    await page.waitForURL("**/discover");
    const asked = await answerAll(page, locale);
    expect(asked).toBeGreaterThanOrEqual(4);
    expect(asked).toBeLessThanOrEqual(6);

    await expectNoSidewaysScroll(page);
    await page.getByRole("button", { name: m.photo.without }).click();
    await expect(page.getByText(m.creating.stages[0])).toBeVisible();

    // The dream comes first, and says what it is.
    await page.waitForURL("**/my-dream", { timeout: 15_000 });
    await expect(page.getByText(m.possible).first()).toBeVisible();
    await expect(page.getByText(m.dream.photosSample).first()).toBeVisible();
    await expect(page.getByText(m.dream.writtenByRules)).toBeVisible();
    await expect(page.getByRole("button", { name: m.dream.watch })).toBeInViewport({ ratio: 1 });
    await expectNoSidewaysScroll(page);
    const nav = page.getByRole("navigation");
    await expect(nav.getByRole("link")).toHaveText([m.nav.dream, m.nav.plan]);

    // The film plays, pauses, and ends on a real step.
    const film = page.getByTestId("film");
    const position = page.getByRole("slider");
    await page.getByRole("button", { name: m.dream.watch }).click();
    await expect.poll(async () => Number(await position.inputValue()), { timeout: 12_000 }).toBeGreaterThan(5600);
    await expect(film).toHaveAttribute("data-playing", "true");
    await film.click({ position: { x: 100, y: 200 } });
    await expect(film).toHaveAttribute("data-playing", "false");
    const total = Number(await position.getAttribute("max"));
    expect(total).toBeGreaterThanOrEqual(25_000);
    expect(total).toBeLessThanOrEqual(40_500);
    await position.fill(String(total));
    await expect(film.getByText(m.dream.firstStep.split("{step}")[0])).toBeVisible();
    await expect(film.getByRole("link", { name: m.dream.toPlan })).toBeVisible();

    // Every scene picture really arrives.
    for (const heading of await page.getByRole("heading", { level: 3 }).all()) await heading.scrollIntoViewIfNeeded();
    await expect
      .poll(() => page.locator("main article img").evaluateAll((all) => all.length >= 3 && all.every((i) => (i as HTMLImageElement).naturalWidth > 0)))
      .toBe(true);

    await nav.getByRole("link", { name: m.nav.plan }).click();
    await page.waitForURL("**/my-plan");
    await expectNoSidewaysScroll(page);
    for (const title of [m.plan.next, m.plan.pathTitle, m.plan.fromTitle, m.plan.basisTitle, m.plan.changedTitle]) {
      await expect(page.getByRole("heading", { name: title })).toBeVisible();
    }
    await expect(page.getByText(m.plan.rules)).toBeVisible();
    await expect(page.getByText(m.plan.disclaimer)).toBeVisible();
    const stops = await page.getByTestId("path").locator("> li").count();
    expect(stops).toBeGreaterThanOrEqual(3);
    expect(stops).toBeLessThanOrEqual(5);
    await expect(page.locator("main")).not.toContainText(/undefined|NaN|\{|\}/);

    // And back to the dream.
    await page.getByRole("link", { name: m.plan.again }).click();
    await page.waitForURL("**/my-dream");
    expect(problems).toEqual([]);
  });
}
