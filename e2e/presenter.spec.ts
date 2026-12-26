import { test, expect, Page } from "@playwright/test";

const SETS = {
  example: "example-quiz",
  y2025: "end-of-year-2025",
  y2026: "end-of-year-2026",
};
const NEWS = 0;
const FAMILY = 7;
const FINALE = 10;

interface Seed {
  set?: string;
  category?: number;
  question?: number;
  intro?: boolean;
  teams?: string[];
}

async function seedQuiz(page: Page, { set = SETS.example, category = 0, question = 0, intro = false, teams = ["Reds", "Blues"] }: Seed = {}) {
  await page.goto("/");
  await page.evaluate(
    ({ set, category, question, intro, names }) => {
      const teams = names.map((name, i) => ({ id: `team-${i}`, name, color: i ? "#3b82f6" : "#ef4444" }));
      const scores = Object.fromEntries(teams.map((t) => [t.id, { teamId: t.id, categoryScores: {}, totalScore: 0 }]));
      localStorage.setItem("quizmaster-page-state", "quiz");
      localStorage.setItem("quizmaster-score-state", JSON.stringify({ teams, scores, questionAwards: {} }));
      localStorage.setItem(
        "quizmaster-quiz-state",
        JSON.stringify({
          status: "playing",
          questionSetId: set,
          currentCategoryIndex: category,
          currentQuestionIndex: question,
          showingSectionIntro: intro,
        })
      );
    },
    { set, category, question, intro, names: teams }
  );
  await page.reload();
}

async function present(page: Page) {
  const popup = page.waitForEvent("popup");
  await page.getByRole("button", { name: "Present on second screen" }).click();
  const tv = await popup;
  await expect(page.getByText("TV window connected")).toBeVisible();
  return tv;
}

const notes = (page: Page) => page.getByRole("complementary", { name: "Private notes" });
const showNotes = (page: Page) => page.getByRole("button", { name: "Show private notes" });
const tvStatus = (page: Page) => page.getByTestId("tv-status");
const button = (page: Page, name: string | RegExp) => page.getByRole("button", { name });

const savedGame = (page: Page) =>
  page.evaluate(() => ["page", "quiz", "score"].map((key) => localStorage.getItem(`quizmaster-${key}-state`)));

async function expectNoHostControls(tv: Page) {
  await tv.mouse.move(5, 5);
  await expect(tv.getByRole("button")).toHaveText(["Full screen (F)"]);
  await expect(tv.getByRole("link")).toHaveCount(0);
}

async function expectAbsent(page: Page, ...secrets: string[]) {
  const html = await page.content();
  for (const secret of secrets) expect(html).not.toContain(secret);
}

test.describe("Presenter mode", () => {
  test("starts from team setup and follows the host through to the results", async ({ page }) => {
    await page.goto("/");
    await button(page, "Start Quiz").click();
    await page.getByRole("textbox").fill("Reds");
    await button(page, "Add").click();
    await page.getByRole("textbox").fill("Half typed");

    const tv = await present(page);
    await expect(page.getByRole("textbox")).toHaveValue("Half typed");
    await expect(tv.getByText("Example Quiz")).toBeVisible();
    await expect(tv.getByText("Reds")).toBeVisible();

    await button(page, "Start Quiz").click();
    await expect(tv.getByRole("heading", { name: "General Knowledge" })).toBeVisible();
    await expectAbsent(tv, "capital of France");
    await expectNoHostControls(tv);

    await button(page, "Start Section").click();
    await expect(tv.getByRole("heading", { name: "What is the capital of France?" })).toBeVisible();
    await page.keyboard.press("Space");
    await button(page, "Reds").click();
    await expect(tv.getByLabel("Points awarded")).toContainText("Reds +10");

    for (let i = 0; i < 3; i++) await page.keyboard.press("ArrowRight");
    await expect(tv.getByRole("heading", { name: "Science" })).toBeVisible();
    await page.keyboard.press("Enter");
    await page.keyboard.press("ArrowRight");
    await page.keyboard.press("ArrowRight");

    await expect(tv.getByRole("heading", { name: "Quiz Complete" })).toBeVisible();
    await expect(tvStatus(page)).toHaveText("On the TV: End of quiz, scores hidden");
    await expectAbsent(tv, "10 p", "Reds");
    await showNotes(page).click();
    await expect(notes(page)).toContainText("Reds10");
    await expectNoHostControls(tv);

    await button(page, "Reveal Scores").click();
    await expect(tv.getByText("Final Standings")).toBeVisible();
    await expect(tv.getByText("10 points")).toBeVisible();
    await expectNoHostControls(tv);

    await button(page, "Play Again").click();
    await expect(tv.getByRole("heading", { name: "Quizmaster" })).toBeVisible();
    await expect(tv.getByText("Final Standings")).toHaveCount(0);
  });

  test("private notes only appear when asked for and never reach the TV", async ({ page }) => {
    await seedQuiz(page, { question: 2 });
    const before = await savedGame(page);
    const tv = await present(page);
    expect(await savedGame(page)).toEqual(before);

    await expect(tv.getByRole("heading", { name: "What is 2 + 2?" })).toBeVisible();
    await expect(page.getByText("choose extend, not mirror")).toBeVisible();
    await expect(page.getByText("Also accept: four")).toHaveCount(0);
    await expect(page.getByText("What is H2O")).toHaveCount(0);

    await showNotes(page).click();
    await expect(notes(page)).toContainText("Also accept: four");
    await expect(notes(page)).toContainText("Up next, in Science");
    await expect(notes(page)).toContainText("What is H2O commonly known as?");
    await expect(tvStatus(page)).toHaveText("On the TV: Question, answer hidden");
    await expect(tv.getByText("Answer", { exact: true })).toHaveCount(0);
    await expectAbsent(tv, "four", "H2O");
    await expectNoHostControls(tv);

    await page.keyboard.press("Escape");
    await expect(page.getByText("Also accept: four")).toHaveCount(0);
    await showNotes(page).click();
    await page.setViewportSize({ width: 1280, height: 400 });
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await expect(button(page, /Hide private notes/)).toBeInViewport({ ratio: 1 });
    await button(page, /Hide private notes/).click();
    await expect(page.getByText("Also accept: four")).toHaveCount(0);
    await expect(tv.getByRole("heading", { name: "What is 2 + 2?" })).toBeVisible();
  });

  test("the TV marks the right option only between reveal and hide", async ({ page }) => {
    await seedQuiz(page, { question: 1 });
    const tv = await present(page);
    const marked = tv.locator(".bg-emerald-500");

    await expect(tv.getByText("Mars")).toHaveCount(1);
    await expect(marked).toHaveCount(0);
    await button(page, /Reveal Answer/).click();
    await expect(marked.filter({ hasText: "Mars" })).toHaveCount(2);
    await expect(tvStatus(page)).toHaveText("On the TV: Question and answer");
    await expectNoHostControls(tv);

    await button(page, /Hide Answer/).click();
    await expect(marked).toHaveCount(0);
    await expect(tv.getByText("Mars")).toHaveCount(1);

    await button(page, /Reveal Answer/).click();
    await expect(marked).toHaveCount(2);
    await page.keyboard.press("ArrowRight");
    await expect(tv.getByRole("heading", { name: "What is 2 + 2?" })).toBeVisible();
    await expect(marked).toHaveCount(0);
  });

  test("picture descriptions and answer pictures stay private until reveal", async ({ page }) => {
    await seedQuiz(page, { set: SETS.y2025, category: FAMILY, question: 1 });
    const tv = await present(page);
    const picture = tv.locator('img[src="/images/quiz/2025/family-cheese.png"]');

    await expect(picture).toBeVisible();
    await expect(picture).toHaveAttribute("alt", "Question image");
    await expectAbsent(tv, "family-cheese-answer", "Cheese selection");
    await showNotes(page).click();
    await expect(notes(page).locator('img[src$="family-cheese-answer.png"]')).toBeVisible();
    await expectAbsent(tv, "family-cheese-answer");

    await page.keyboard.press("Space");
    await expect(tv.locator('img[src$="family-cheese-answer.png"]')).toBeVisible();
    await page.keyboard.press("Space");
    await expect(tv.locator('img[src$="family-cheese-answer.png"]')).toHaveCount(0);
  });

  test("tiles, stop, wrong, cancel, right and corrections reach the TV", async ({ page }) => {
    await seedQuiz(page, { set: SETS.y2026, category: FINALE });
    const tv = await present(page);
    const points = tv.getByTestId("catchphrase-points");
    const turn = tv.getByTestId("catchphrase-turn");

    await expect(turn).toHaveText("Blues");
    await expect(points).toHaveText("10points");
    await button(page, "Tile 5").click();
    await expect(tv.getByTestId("tile-5")).toHaveCSS("opacity", "0");
    await expect(tv.getByTestId("tile-4")).toHaveCSS("opacity", "1");
    await expect(turn).toHaveText("Reds");
    await page.keyboard.press("2");
    await expect(points).toHaveText("9points");

    await button(page, "Stop: Blues").click();
    await expect(tv.getByText("Stop! Now guessing")).toBeVisible();
    await button(page, "Cancel stop").click();
    await expect(tv.getByText("Stop! Now guessing")).toHaveCount(0);
    await button(page, "Stop: Blues").click();
    await button(page, "✗ Wrong").click();
    await expect(tv.getByText("✗ wrong")).toBeVisible();
    await expect(tv.getByRole("img")).toHaveAttribute("alt", "Hidden picture");
    await expectAbsent(tv, "Pigs in blankets", "Three little pigs");
    await expectNoHostControls(tv);

    await button(page, "Stop: Reds").click();
    await button(page, "✓ Right").click();
    await expect(tv.getByText("Pigs in blankets", { exact: true })).toBeVisible();
    await expect(tv.getByTestId("catchphrase-result")).toHaveText("Reds: +9 points");
    await expectNoHostControls(tv);
    await button(page, "Blues").click();
    await expect(tv.getByTestId("catchphrase-result")).toHaveText("Blues: +9 points");

    await showNotes(page).click();
    await expect(notes(page)).toContainText("Reds0");
    await expect(notes(page)).toContainText("Blues9");

    await button(page, /Next/).click();
    await expect(tv.getByTestId("tile-5")).toHaveCSS("opacity", "1");
    await button(page, "Finish unanswered").click();
    await expect(tv.getByTestId("catchphrase-result")).toHaveText("No points awarded");
  });

  test("zoom steps match on both screens", async ({ page }) => {
    await seedQuiz(page, { set: SETS.y2026, category: NEWS, question: 3 });
    const tv = await present(page);
    const transform = (target: Page) => target.getByTestId("catchphrase-board").locator("img").evaluate((img) => img.style.transform);

    await expect(tv.getByTestId("zoom-cover")).toHaveCSS("opacity", "1");
    await button(page, "Show close-up").click();
    await expect(tv.getByTestId("zoom-cover")).toHaveCSS("opacity", "0");
    const closeUp = await transform(tv);
    await page.keyboard.press("z");
    await expect(tv.getByTestId("catchphrase-points")).toHaveText("9points");
    expect(await transform(tv)).not.toBe(closeUp);
    expect(await transform(tv)).toBe(await transform(page));
  });

  test("the scoreboard shows on the TV only while the host asks for it", async ({ page }) => {
    await seedQuiz(page);
    const tv = await present(page);
    await button(page, /Show scoreboard on TV/).click();
    await expect(tv.getByRole("heading", { name: "Scoreboard" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Scoreboard" })).toHaveCount(0);
    for (const name of [/Reveal Answer/, /Next/, /Previous/]) await expect(button(page, name)).toBeDisabled();
    await expect(page.getByText("Hide the scoreboard to carry on")).toBeVisible();
    await page.keyboard.press("s");
    await expect(tv.getByRole("heading", { name: "What is the capital of France?" })).toBeVisible();
    await expect(tv.getByRole("heading", { name: "Scoreboard" })).toHaveCount(0);
  });

  test("a blocked window keeps the one-screen game and can be retried", async ({ page }) => {
    await seedQuiz(page);
    const before = await savedGame(page);
    await page.evaluate(() => {
      const original = window.open;
      window.open = () => {
        window.open = original;
        return null;
      };
    });
    await button(page, "Present on second screen").click();
    await expect(page.getByRole("alert")).toContainText("Your browser blocked the TV window");
    await expect(notes(page)).toHaveCount(0);
    await expect(button(page, /Reveal Answer/)).toBeVisible();
    expect(await savedGame(page)).toEqual(before);

    const popup = page.waitForEvent("popup");
    await button(page, "Try again").click();
    await expect((await popup).getByRole("heading", { name: "What is the capital of France?" })).toBeVisible();
    await expect(page.getByRole("alert")).toHaveCount(0);
  });

  test("closing the TV window hides notes and reopening carries on", async ({ page, context }) => {
    await seedQuiz(page, { question: 2 });
    const tv = await present(page);
    await showNotes(page).click();
    await expect(notes(page)).toContainText("Also accept: four");

    await tv.close();
    await expect(page.getByText("TV window disconnected")).toBeVisible();
    await expect(page.getByText("Also accept: four")).toHaveCount(0);
    await expect(showNotes(page)).toBeDisabled();
    await page.keyboard.press("ArrowLeft");

    const popup = page.waitForEvent("popup");
    await button(page, "Reopen TV window").click();
    const reopened = await popup;
    await expect(reopened.getByRole("heading", { name: /Red Planet/ })).toBeVisible();
    await expect(page.getByText("TV window connected")).toBeVisible();
    await expect(showNotes(page)).toBeEnabled();

    await button(page, "Find TV window").click();
    await button(page, "Find TV window").click();
    expect(context.pages()).toHaveLength(2);
  });

  test("refreshing either window reconnects without showing notes or a second window", async ({ page, context }) => {
    await seedQuiz(page, { question: 2 });
    const tv = await present(page);
    await showNotes(page).click();

    await page.reload();
    await expect(page.getByText("TV window connected")).toBeVisible();
    await expect(page.getByText("Also accept: four")).toHaveCount(0);
    await button(page, "Find TV window").click();
    expect(context.pages()).toHaveLength(2);

    await tv.reload();
    await expect(tv.getByRole("heading", { name: "What is 2 + 2?" })).toBeVisible();
    await page.keyboard.press("ArrowLeft");
    await expect(tv.getByRole("heading", { name: /Red Planet/ })).toBeVisible();
  });

  test("the TV goes blank when the host leaves or was never there", async ({ page, context }) => {
    const direct = await context.newPage();
    await seedQuiz(page);
    await direct.goto("/?audience");
    await expect(direct.getByText("Waiting for the host")).toBeVisible();

    const tv = await present(page);
    await expect(tv.getByRole("heading", { name: "What is the capital of France?" })).toBeVisible();
    await expect(direct.getByText("Waiting for the host")).toBeVisible();
    await page.close();
    await expect(tv.getByText("Waiting for the host")).toBeVisible();
    await expect(tv.getByText("capital of France")).toHaveCount(0);
  });

  test("resets reach the TV and leaving presenter mode restores one screen", async ({ page }) => {
    await seedQuiz(page, { question: 1 });
    const tv = await present(page);
    await showNotes(page).click();
    await button(page, "Settings").click();
    await button(page, "Reset Game").click();
    await page.getByRole("button", { name: "Reset", exact: true }).click();
    await expect(tv.getByRole("heading", { name: "Quizmaster" })).toBeVisible();
    await expect(tv.getByText("Reds")).toHaveCount(0);

    const closed = tv.waitForEvent("close");
    await button(page, "Back to one screen").click();
    await closed;
    await expect(notes(page)).toHaveCount(0);
    await expect(page.getByText("Private host screen")).toHaveCount(0);
    await expect(button(page, "Start Quiz")).toBeVisible();
    await page.reload();
    await expect(page.getByText("Private host screen")).toHaveCount(0);
  });

  test("keys pressed on presenter buttons do not act on the TV", async ({ page }) => {
    await seedQuiz(page);
    const tv = await present(page);
    await showNotes(page).focus();
    await page.keyboard.press("Space");
    await expect(notes(page)).toContainText("Private answer");
    await expect(tvStatus(page)).toHaveText("On the TV: Question, answer hidden");
    await page.keyboard.press("Space");
    await expect(tv.getByText("Paris")).toBeVisible();
  });
});
