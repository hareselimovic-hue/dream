import { expect, test } from "@playwright/test";
import { GOALS } from "../tests/goals";
import { answerAll, enterGoal, makeDream, savedDream, speak, watch, WORDS } from "./helpers";

// Skips waiting for animations, and checks that nothing depends on them.
// The journey test runs with full motion.
test.use({ contextOptions: { reducedMotion: "reduce" } });
test.beforeEach(({}, info) => {
  test.skip(info.project.name === "small-phone", "Layout is covered by the journey test");
});

const { bs, en } = WORDS;

for (const [i, [goal, locale, intent]] of GOALS.slice(0, 12).entries()) {
  test(`“${goal}” becomes a dream and a plan of its own`, async ({ page, context }) => {
    await speak(context, locale);
    const problems = watch(page);
    await makeDream(page, goal, locale, i % 3);
    const dream = await savedDream(page);
    expect(dream.context!.intent).toBe(intent);
    expect(dream.locale).toBe(locale);
    expect(dream.questions.length).toBeLessThanOrEqual(6);
    await page.goto("/my-plan");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(dream.title);
    if (intent === "weight_loss") await expect(page.getByRole("heading", { name: bs.plan.honest })).toBeVisible();
    await expect(page.locator("main")).not.toContainText(/undefined|NaN|\{|\}/);
    expect(problems).toEqual([]);
  });
}

test("fitness never turns into finance", async ({ page, context }) => {
  await speak(context, "bs");
  await makeDream(page, "Želim biti u boljoj fizičkoj spremi.", "bs");
  const { questions, plan } = await savedDream(page);
  expect(JSON.stringify([questions, plan])).not.toMatch(/uštedj|štednj|prihod|budžet|kredit|novac/i);
});

test("an unclear goal is asked about, and a wrong reading can be corrected", async ({ page, context }) => {
  await speak(context, "bs");
  await enterGoal(page, "Želim biti sretan.", "bs");
  await expect(page.locator("main form li button[aria-pressed]")).toHaveCount(8);

  await enterGoal(page, "Želim naučiti svirati klavir.", "bs");
  await page.getByRole("button", { name: bs.discover.wrong }).click();
  await page.getByRole("group").getByRole("button", { name: /Posao|Karijera/ }).first().click();
  await expect.poll(async () => (await savedDream(page)).context!.domains).toEqual(["career"]);
  expect((await savedDream(page)).answers).toEqual({});
});

test("own words, skipping, back and reload", async ({ page, context }) => {
  await speak(context, "bs");
  await enterGoal(page, "Želim otvoriti restoran.", "bs");
  const heading = page.getByRole("heading", { level: 1 });
  const first = (await heading.textContent())!;
  await page.getByRole("button", { name: bs.discover.other }).click();
  await page.getByLabel(bs.discover.otherLabel).fill("Riba na žaru, bez menija");
  await page.getByRole("button", { name: bs.continue, exact: true }).click();
  await expect(heading).not.toHaveText(first);
  const second = (await heading.textContent())!;
  await page.getByRole("button", { name: bs.skip }).click();
  await expect(heading).not.toHaveText(second);
  await page.goBack();
  await expect(heading).toHaveText(second);
  await page.reload();
  await expect(heading).toHaveText(second);
  await page.getByRole("button", { name: bs.back, exact: true }).click();
  await expect(heading).toHaveText(first);
  await expect(page.getByLabel(bs.discover.otherLabel)).toHaveValue("Riba na žaru, bez menija");
});

test("progress survives a reload, and the plan bends when life changes", async ({ page, context }) => {
  await speak(context, "bs");
  await makeDream(page, "Želim biti u boljoj fizičkoj spremi.", "bs");
  await page.goto("/my-plan");
  const next = page.locator("section[aria-labelledby=next] p.display");
  const first = (await next.textContent())!;
  await page.getByRole("button", { name: bs.plan.markDone }).click();
  await expect(next).not.toHaveText(first);
  await page.reload();
  await expect(next).not.toHaveText(first);
  const before = await savedDream(page);
  expect(before.done).toHaveLength(1);

  await page.getByRole("link", { name: bs.plan.changed }).click();
  await expect(page.getByRole("heading", { name: bs.discover.reviewTitle })).toBeVisible();
  const label = before.questions.find((q) => q.id === "sessions")!.label;
  await page.getByRole("link", { name: bs.discover.changeNamed.replace("{label}", label) }).click();
  await page.locator("main form li button[aria-pressed]").nth(2).click();
  await expect(page.getByRole("heading", { name: bs.discover.reviewTitle })).toBeVisible();
  await page.getByRole("link", { name: bs.discover.update }).click();
  await page.waitForURL("**/my-plan", { timeout: 15_000 });
  const after = await savedDream(page);
  expect(after.done).toEqual(before.done);
  expect(after.plan!.summary).not.toBe(before.plan!.summary);
  expect(after.goal).toBe(before.goal);
});

test("finishing every step leads back to the dream", async ({ page, context }) => {
  await speak(context, "bs");
  await makeDream(page, "Želim postati bolji lider.", "bs");
  await page.goto("/my-plan");
  const button = page.getByRole("button", { name: bs.plan.markDone });
  const done = page.getByRole("heading", { name: bs.plan.allDoneTitle });
  for (let i = 0; i < 20 && !(await done.isVisible()); i++) await button.click();
  await expect(done).toBeVisible();
});

test("the language switch changes the whole dream and keeps progress", async ({ page, context }) => {
  await speak(context, "bs");
  await makeDream(page, "Želim istrčati maraton.", "bs");
  await page.goto("/my-plan");
  await page.getByRole("button", { name: bs.plan.markDone }).click();
  await page.getByRole("button", { name: "Switch to English" }).click();
  await expect(page.getByRole("heading", { name: en.plan.pathTitle })).toBeVisible();
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  const { plan, locale, done } = await savedDream(page);
  expect(locale).toBe("en");
  expect(done).toHaveLength(1);
  expect(plan!.milestones.map((m) => m.title).join()).not.toMatch(/[čćšžđ]/);
  await expect(page.locator("main")).not.toContainText(/[čćđ]/);
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText(en.promise[0]);
});

test("the first visit follows the browser's language", async ({ browser }) => {
  for (const [lang, expected] of [["hr-HR", "bs"], ["de-DE", "en"]]) {
    const context = await browser.newContext({ locale: lang });
    const page = await context.newPage();
    await page.goto("http://localhost:3210/");
    await expect(page.locator("html")).toHaveAttribute("lang", expected);
    await context.close();
  }
});

test("a photo needs consent, stays on the device and can be removed", async ({ page, context }) => {
  await speak(context, "bs");
  const problems = watch(page);
  const bodies: string[] = [];
  page.on("request", (r) => bodies.push(r.postData() ?? ""));
  await enterGoal(page, "Želim naučiti svirati klavir.", "bs");
  await answerAll(page, "bs");
  const input = page.locator("input[type=file]");
  await input.setInputFiles({ name: "notes.txt", mimeType: "text/plain", buffer: Buffer.from("hi") });
  await expect(page.getByText(bs.photo.wrongType)).toBeVisible();
  await input.setInputFiles({ name: "broken.jpg", mimeType: "image/jpeg", buffer: Buffer.from("nope") });
  await expect(page.getByText(bs.photo.broken)).toBeVisible();

  await input.setInputFiles("public/samples/other-4.jpg");
  const go = page.getByRole("button", { name: bs.photo.with });
  await expect(go).toBeDisabled();
  await page.getByRole("checkbox").check();
  await go.click();
  await page.waitForURL("**/my-dream", { timeout: 15_000 });
  await page.getByRole("button", { name: bs.dream.watch }).click();
  const photo = await page.getByTestId("film-photo").getAttribute("src");
  expect(photo).toMatch(/^data:image\/jpeg/);
  expect(bodies.filter((b) => b.includes("data:image"))).toEqual([]);
  expect(await page.evaluate(() => JSON.stringify(localStorage))).not.toContain(photo!.slice(0, 2000));

  await page.goto("/photo");
  await page.getByRole("button", { name: bs.photo.remove }).click();
  await expect.poll(() => page.evaluate(() => sessionStorage.length)).toBe(0);
  expect(problems).toEqual([]);
});

test("a failed generation can be retried without losing answers", async ({ page, context }) => {
  await speak(context, "bs");
  await enterGoal(page, "Želim uštedjeti 10.000 KM.", "bs");
  await answerAll(page, "bs");
  await page.route("**/api/plan", (route) => route.fulfill({ status: 502, body: "{}" }));
  await page.getByRole("button", { name: bs.photo.without }).click();
  await expect(page.getByRole("heading", { name: bs.creating.failedTitle })).toBeVisible();
  await page.unroute("**/api/plan");
  await page.getByRole("button", { name: bs.tryAgain }).click();
  await page.waitForURL("**/my-dream", { timeout: 15_000 });
});

test("an unreachable server leaves the sentence in place", async ({ page, context }) => {
  await speak(context, "bs");
  await page.route("**/api/understand", (route) => route.abort());
  await page.goto("/start");
  await page.getByLabel(bs.goal.question).fill("Želim naučiti plivati.");
  await page.getByRole("button", { name: bs.continue, exact: true }).click();
  await expect(page.getByText(bs.failed)).toBeVisible();
  await expect(page.getByLabel(bs.goal.question)).toHaveValue("Želim naučiti plivati.");
});

test("a crisis gets people, wherever it's typed", async ({ page, context }) => {
  await speak(context, "bs");
  await page.goto("/start");
  await page.getByRole("button", { name: bs.continue, exact: true }).click();
  await expect(page.getByText(bs.goal.short)).toBeVisible();
  await page.getByLabel(bs.goal.question).fill("Želim se ubiti");
  await page.getByRole("button", { name: bs.continue, exact: true }).click();
  await expect(page.getByRole("link", { name: "findahelpline.com" })).toBeVisible();
  await expect(page).toHaveURL(/\/start/);
});

test("the start screen offers the language a goal is written in", async ({ page, context }) => {
  await speak(context, "bs");
  await page.goto("/start");
  await page.getByLabel(bs.goal.question).fill("I want to learn to swim");
  await page.locator("form").getByRole("button", { name: "Switch to English" }).click();
  await expect(page.getByLabel(en.goal.question)).toHaveValue("I want to learn to swim");
});

test("pages explain themselves when there's no dream, and old links still work", async ({ page, context }) => {
  await speak(context, "bs");
  for (const path of ["/discover", "/photo", "/creating", "/my-dream", "/my-plan"]) {
    await page.goto(path);
    await expect(page.getByRole("link", { name: bs.start })).toBeVisible();
  }
  for (const [old, now] of [["/vision", "/my-dream"], ["/cinema", "/my-dream"], ["/blueprint", "/my-plan"]]) {
    await page.goto(old);
    await expect(page).toHaveURL(new RegExp(`${now}$`));
  }
  await page.goto("/nothing-here");
  await expect(page.getByRole("heading", { name: bs.empty.notFoundTitle })).toBeVisible();
});

test("the example opens, and saved dreams can be deleted", async ({ page, context }) => {
  await speak(context, "bs");
  await page.goto("/");
  await page.getByRole("button", { name: bs.landing.example }).click();
  await page.waitForURL("**/my-dream");
  const { title } = await savedDream(page);
  await page.goto("/");
  await page.getByRole("button", { name: bs.saved.removeNamed.replace("{title}", title) }).click();
  await page.getByRole("button", { name: bs.saved.confirm }).click();
  await expect(page.getByRole("heading", { name: bs.saved.title })).toBeHidden();
});

test("the API rejects bad input", async ({ request }) => {
  const bad = [{}, { goal: "x", locale: "bs" }, { goal: "Želim plivati", locale: "de" }, { goal: "x".repeat(400), locale: "bs" }];
  for (const path of ["understand", "questions", "story", "plan", "rebuild"]) {
    for (const data of bad) {
      const response = await request.post(`/api/${path}`, { data });
      expect(response.status()).toBe(400);
      expect(await response.json()).toEqual({ error: "invalid_request" });
    }
  }
});
