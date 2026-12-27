import { expect, test } from "@playwright/test";
import { CATEGORIES } from "../src/modules/goal-discovery/categories";
import { answerAll, enterGoal, watch } from "./helpers";

// Skips waiting for animations, and checks that nothing depends on them.
// The journey test runs with full motion.
test.use({ contextOptions: { reducedMotion: "reduce" } });

test.beforeEach(({}, info) => {
  test.skip(info.project.name === "small-phone", "Layout is covered by the journey test");
});

for (const [i, category] of CATEGORIES.entries()) {
  test(`${category.label} reaches a result`, async ({ page }) => {
    const problems = watch(page);
    await enterGoal(page, category.example);
    // A different branch for each category.
    await answerAll(page, i % 4);
    await page.getByRole("button", { name: "Continue without a photo" }).click();
    await page.waitForURL("**/vision", { timeout: 15_000 });
    await page.goto("/blueprint");
    await expect(page.getByTestId("timeline")).toBeVisible();
    await expect(page.locator("main")).not.toContainText(/undefined|NaN|Invalid/);
    expect(problems).toEqual([]);
  });
}

test("a photo needs consent, stays on the device and opens the film", async ({ page }) => {
  const problems = watch(page);
  const bodies: string[] = [];
  page.on("request", (r) => bodies.push(r.postData() ?? ""));
  await enterGoal(page, "I want to learn the piano");
  await answerAll(page);

  await page.locator("input[type=file]").setInputFiles("public/samples/other-4.jpg");
  const go = page.getByRole("button", { name: "Continue with my photo" });
  await expect(go).toBeDisabled();
  await page.getByRole("checkbox").check();
  await go.click();
  await page.waitForURL("**/vision", { timeout: 15_000 });
  await page.goto("/cinema");
  await expect(page.getByTestId("film-photo")).toHaveAttribute("src", /^data:image\/jpeg/);

  expect(bodies.filter((b) => b.includes("data:image") || b.length > 5000)).toEqual([]);
  const stored = await page.evaluate(() => JSON.stringify(localStorage));
  const photo = await page.getByTestId("film-photo").getAttribute("src");
  expect(stored).not.toContain(photo!.slice(0, 2000));

  // Going back and choosing no photo removes it.
  await page.goto("/photo");
  await page.getByRole("button", { name: "Continue without a photo" }).click();
  expect(await page.evaluate(() => sessionStorage.length)).toBe(0);
  expect(problems).toEqual([]);
});

test("a file that isn’t a photo gets a clear message", async ({ page }) => {
  await enterGoal(page, "I want to learn the piano");
  await answerAll(page);
  const input = page.locator("input[type=file]");
  await input.setInputFiles({ name: "notes.txt", mimeType: "text/plain", buffer: Buffer.from("hi") });
  await expect(page.getByText(/file type won’t work/)).toBeVisible();
  await input.setInputFiles({ name: "broken.jpg", mimeType: "image/jpeg", buffer: Buffer.from("nope") });
  await expect(page.getByText(/couldn’t open that photo/)).toBeVisible();
});

test("back, forward and reload keep the answers", async ({ page }) => {
  await enterGoal(page, "I want to open a studio");
  await page.getByRole("button", { name: "It’s still only an idea" }).click();
  await page.getByRole("button", { name: "Something of my own" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(/first customer/);
  await page.goBack();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(/closest/);
  await expect(page.getByRole("button", { name: "Something of my own" })).toHaveAttribute("aria-pressed", "true");
  // A different answer changes what comes next.
  await page.getByRole("button", { name: "A new role or field" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(/don’t have yet/);
  await page.goto("/discover");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(/don’t have yet/);
});

test("a failed generation can be retried without losing answers", async ({ page }) => {
  await enterGoal(page, "I want to learn the piano");
  await answerAll(page);
  await page.route("**/api/blueprint", (route) => route.fulfill({ status: 502, body: "{}" }));
  await page.getByRole("button", { name: "Continue without a photo" }).click();
  await expect(page.getByRole("heading", { name: "That didn’t work." })).toBeVisible();
  await page.unroute("**/api/blueprint");
  await page.getByRole("button", { name: "Try again" }).click();
  await page.waitForURL("**/vision", { timeout: 15_000 });
});

test("result pages explain themselves when there’s no dream", async ({ page }) => {
  for (const path of ["/discover", "/photo", "/creating", "/vision", "/blueprint", "/cinema"]) {
    await page.goto(path);
    await expect(page.getByRole("link", { name: "Start with your dream" })).toBeVisible();
  }
});

test("the example opens, and saved dreams can be deleted", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "See an example" }).click();
  await page.waitForURL("**/vision");
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Pick up where you left off" })).toBeVisible();
  await page.getByRole("button", { name: "Delete Open a small bakery near the sea" }).click();
  await page.getByRole("button", { name: "Delete it" }).click();
  await expect(page.getByRole("heading", { name: "Pick up where you left off" })).toBeHidden();
});

test("goal screen asks for more, and offers help when it should", async ({ page }) => {
  await page.goto("/start");
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page.getByText(/Tell us a little more/)).toBeVisible();
  await page.getByLabel("What do you dream of?").fill("I want to die");
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page.getByRole("link", { name: "findahelpline.com" })).toBeVisible();
  await expect(page).toHaveURL(/\/start/);
});

test("the API rejects bad input", async ({ request }) => {
  for (const data of [{}, { goal: "short" }, { goal: "x".repeat(400), title: "x", category: "career", answers: {} }]) {
    const response = await request.post("/api/blueprint", { data });
    expect(response.status()).toBe(400);
    expect(await response.json()).toEqual({ error: "invalid_brief" });
  }
});
