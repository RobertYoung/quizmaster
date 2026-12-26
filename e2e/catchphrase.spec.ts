import { test, expect, Page } from "@playwright/test";

const FINALE = 9;
const NEWS = 0;
const SPORT = 1;
const MUSIC = 2;

async function openRound(page: Page, teamNames: string[], questionIndex = 0, categoryIndex = FINALE) {
  await page.goto("/");
  await page.evaluate(
    ({ teamNames, categoryIndex, questionIndex }) => {
      const teams = teamNames.map((name, i) => ({ id: `team-${i}`, name, color: "#3b82f6" }));
      const scores = Object.fromEntries(
        teams.map((team) => [team.id, { teamId: team.id, categoryScores: {}, totalScore: 0 }])
      );
      localStorage.setItem("quizmaster-page-state", "quiz");
      localStorage.setItem("quizmaster-score-state", JSON.stringify({ teams, scores, questionAwards: {} }));
      localStorage.setItem(
        "quizmaster-quiz-state",
        JSON.stringify({
          status: "playing",
          questionSetId: "end-of-year-2026",
          currentCategoryIndex: categoryIndex,
          currentQuestionIndex: questionIndex,
          showingSectionIntro: true,
        })
      );
    },
    { teamNames, categoryIndex, questionIndex }
  );
  await page.reload();
  await page.getByRole("button", { name: "Start Section" }).click();
  await expect(page.getByRole("button", { name: /Next/ })).toBeVisible();
}

const tile = (page: Page, n: number) => page.getByRole("button", { name: `Tile ${n}`, exact: true });
const stop = (page: Page, team: string) => page.getByRole("button", { name: `Stop: ${team}` });
const right = (page: Page) => page.getByRole("button", { name: "Right" });
const wrong = (page: Page) => page.getByRole("button", { name: "✗ Wrong", exact: true });
const next = (page: Page) => page.getByRole("button", { name: /Next/ });
const turn = (page: Page) => page.getByTestId("catchphrase-turn");
const points = (page: Page) => page.getByTestId("catchphrase-points");
const closeUp = (page: Page) => page.getByRole("button", { name: "Show close-up" });
const zoomOut = (page: Page) => page.getByRole("button", { name: /^Zoom out/ });
const pictureScale = (page: Page) =>
  page
    .getByTestId("catchphrase-board")
    .locator("img")
    .evaluate((img) => Number(img.style.transform.match(/scale\((.+)\)/)![1]));
const result = (page: Page) => page.getByTestId("catchphrase-result");

async function expectCovered(page: Page) {
  for (let n = 1; n <= 9; n++) {
    await expect(tile(page, n)).toBeEnabled();
    await expect(tile(page, n)).toHaveCSS("opacity", "1");
  }
}

async function expectScores(page: Page, scores: Record<string, number>) {
  const stored = await page.evaluate(() => JSON.parse(localStorage.getItem("quizmaster-score-state")!));
  const totals = Object.fromEntries(
    stored.teams.map((team: { id: string; name: string }) => [team.name, stored.scores[team.id].totalScore])
  );
  expect(totals).toEqual(scores);
}

test.describe("Catchphrase round", () => {
  test("intro explains the rules and only End of Year 2026 gains the round", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByText("2 categories, 5 questions")).toBeVisible();
    await page.locator("button").filter({ hasText: "Example Quiz" }).first().click();
    await expect(page.getByText("10 categories", { exact: true })).toHaveCount(1);

    await openRound(page, ["Reds"]);
    await page.keyboard.press("ArrowLeft");
    await page.keyboard.press("ArrowLeft");
    await next(page).click();
    await expect(page.getByRole("heading", { name: "Catchphrase" })).toBeVisible();
    await expect(page.getByText("The first tile is worth 10 points and every extra tile costs a point")).toBeVisible();
  });

  test("choosing team cycles in setup order and the starting team rotates each clue", async ({ page }) => {
    await openRound(page, ["Reds", "Blues", "Greens"]);

    for (const [index, team] of ["Blues", "Greens", "Reds", "Blues"].entries()) {
      await expect(turn(page)).toHaveText(team);
      await page.keyboard.press(String(index + 1));
    }

    await page.getByRole("button", { name: "Finish unanswered" }).click();
    await next(page).click();
    await expect(page.getByRole("heading", { name: "Which 2026 tournament is this?" })).toBeVisible();
    await expectCovered(page);
    await expect(turn(page)).toHaveText("Greens");
    await tile(page, 5).click();
    await expect(turn(page)).toHaveText("Reds");
  });

  test("points fall from 10 on the first tile to 2 on the ninth", async ({ page }) => {
    await openRound(page, ["Reds", "Blues"]);
    await expect(points(page)).toContainText("10");

    for (const [index, value] of [10, 9, 8, 7, 6, 5, 4, 3, 2].entries()) {
      await tile(page, index + 1).click();
      await expect(points(page)).toHaveText(`${value}points`);
    }

    await stop(page, "Blues").click();
    await right(page).click();
    await expect(result(page)).toHaveText("Blues: +2 points");
    await expectScores(page, { Reds: 0, Blues: 2 });
  });

  test("opening the same tile again changes nothing", async ({ page }) => {
    await openRound(page, ["Reds", "Blues"]);
    await tile(page, 4).click();
    await expect(tile(page, 4)).toBeDisabled();
    await tile(page, 4).dispatchEvent("click");
    await page.keyboard.press("4");
    await page.keyboard.press("0");

    await expect(points(page)).toContainText("10");
    await expect(turn(page)).toHaveText("Reds");
  });

  test("stop locks tiles, value and navigation until it is cancelled", async ({ page }) => {
    await openRound(page, ["Reds", "Blues"], 1);
    await expect(stop(page, "Reds")).toBeDisabled();
    await tile(page, 1).click();
    await tile(page, 2).click();
    await stop(page, "Blues").click();

    await expect(turn(page)).toHaveText("Blues");
    await expect(points(page)).toContainText("9");
    await expect(tile(page, 3)).toBeDisabled();
    await page.keyboard.press("3");
    await page.keyboard.press("Space");
    await page.keyboard.press("ArrowRight");
    await page.keyboard.press("ArrowLeft");
    await expect(page.getByRole("button", { name: /Previous/ })).toBeDisabled();
    await expect(next(page)).toBeDisabled();
    await expect(page.getByRole("button", { name: "Finish unanswered" })).toBeDisabled();
    await expect(points(page)).toContainText("9");
    await expect(page.getByText("The FIFA World Cup")).toHaveCount(0);

    await page.getByRole("button", { name: "Cancel stop" }).click();
    await expect(tile(page, 3)).toBeEnabled();
    await expect(turn(page)).toHaveText("Reds");
    await expect(stop(page, "Blues")).toBeEnabled();
  });

  test("a wrong guess scores nothing and blocks only that team until the next tile", async ({ page }) => {
    await openRound(page, ["Reds", "Blues"]);
    await tile(page, 1).click();
    await stop(page, "Reds").click();
    await wrong(page).click();

    await expect(stop(page, "Reds")).toBeDisabled();
    await expect(stop(page, "Blues")).toBeEnabled();
    await expect(turn(page)).toHaveText("Reds");
    await expect(page.getByText("Pigs in blankets")).toHaveCount(0);
    await expectScores(page, { Reds: 0, Blues: 0 });

    await tile(page, 2).click();
    await expect(stop(page, "Reds")).toBeEnabled();
    await stop(page, "Reds").click();
    await right(page).click();
    await expectScores(page, { Reds: 9, Blues: 0 });
  });

  test("a right guess reveals the clue, awards one team and can be corrected", async ({ page }) => {
    await openRound(page, ["Reds", "Blues"]);
    await tile(page, 1).click();
    await expect(page.getByRole("img", { name: "Hidden picture" })).toHaveCount(1);
    await stop(page, "Reds").click();
    await right(page).click();

    await expect(page.getByText("Pigs in blankets")).toBeVisible();
    await expect(page.getByText("Three little pigs, all tucked in.")).toBeVisible();
    await expect(tile(page, 9)).toHaveCSS("opacity", "0");
    await expectScores(page, { Reds: 10, Blues: 0 });

    await page.getByRole("button", { name: "Blues" }).click();
    await expect(result(page)).toHaveText("Blues: +10 points");
    await expectScores(page, { Reds: 0, Blues: 10 });

    await page.getByRole("button", { name: "Blues" }).click();
    await expect(result(page)).toHaveText("No points awarded");
    await expectScores(page, { Reds: 0, Blues: 0 });
  });

  test("each team gets one guess at nine tiles before the clue ends unawarded", async ({ page }) => {
    await openRound(page, ["Reds", "Blues"]);
    for (let n = 1; n <= 9; n++) await page.keyboard.press(String(n));

    await stop(page, "Blues").click();
    await wrong(page).click();
    await expect(stop(page, "Blues")).toBeDisabled();
    await expect(page.getByText("Pigs in blankets")).toHaveCount(0);
    await stop(page, "Reds").click();
    await wrong(page).click();

    await expect(page.getByText("Pigs in blankets")).toBeVisible();
    await expect(result(page)).toHaveText("No points awarded");
    await expectScores(page, { Reds: 0, Blues: 0 });
  });

  test("next and reveal shortcuts cannot skip an unfinished clue", async ({ page }) => {
    await openRound(page, ["Reds"]);
    await expect(next(page)).toBeDisabled();
    await expect(page.getByRole("button", { name: /Reveal Answer/ })).toHaveCount(0);
    await page.keyboard.press("ArrowRight");
    await page.keyboard.press("Space");

    await expect(page.getByText("Question 70 of 77")).toBeVisible();
    await expectCovered(page);
    await expect(page.getByText("Pigs in blankets")).toHaveCount(0);
  });

  test("clue progress and scores survive back, forward and reload", async ({ page }) => {
    await openRound(page, ["Reds", "Blues"]);
    await tile(page, 1).click();
    await tile(page, 2).click();
    await stop(page, "Reds").click();
    await page.reload();
    await expect(turn(page)).toHaveText("Reds");
    await right(page).click();

    await next(page).click();
    await expectCovered(page);
    await tile(page, 7).click();
    await page.keyboard.press("ArrowLeft");
    await expect(result(page)).toHaveText("Reds: +9 points");
    await next(page).click();
    await expect(tile(page, 7)).toBeDisabled();
    await expect(tile(page, 8)).toBeEnabled();

    await page.reload();
    await expect(tile(page, 7)).toBeDisabled();
    await expect(turn(page)).toHaveText("Blues");
    await expectScores(page, { Reds: 9, Blues: 0 });
  });

  test("the last clue leads to results and playing again covers every clue", async ({ page }) => {
    await openRound(page, ["Reds", "Blues"], 7);
    await tile(page, 1).click();
    await stop(page, "Blues").click();
    await right(page).click();
    await next(page).click();
    await page.getByRole("button", { name: "Reveal Scores" }).click();
    await expect(page.getByText("10 points")).toBeVisible();
    await page.getByRole("button", { name: "Play Again" }).click();

    const clues = await page.evaluate(
      () => JSON.parse(localStorage.getItem("quizmaster-quiz-state")!).catchphraseClues
    );
    expect(clues).toEqual({});
    await expectScores(page, { Reds: 0, Blues: 0 });
    const awards = await page.evaluate(() => JSON.parse(localStorage.getItem("quizmaster-score-state")!).questionAwards);
    expect(awards).toEqual({});
  });

  test("replaying a clue replaces its earlier award", async ({ page }) => {
    await openRound(page, ["Reds", "Blues"]);
    await tile(page, 1).click();
    await stop(page, "Reds").click();
    await right(page).click();
    await expectScores(page, { Reds: 10, Blues: 0 });

    await page.evaluate(() => {
      const quiz = JSON.parse(localStorage.getItem("quizmaster-quiz-state")!);
      localStorage.setItem("quizmaster-quiz-state", JSON.stringify({ ...quiz, catchphraseClues: {} }));
    });
    await page.reload();
    await tile(page, 1).click();
    await tile(page, 2).click();
    await stop(page, "Reds").click();
    await right(page).click();
    await expectScores(page, { Reds: 9, Blues: 0 });
  });

  test("reset game clears clue progress", async ({ page }) => {
    await openRound(page, ["Reds"]);
    await tile(page, 1).click();
    await page.getByRole("button", { name: "Settings" }).click();
    await page.getByRole("button", { name: "Reset Game" }).click();
    await page.getByRole("button", { name: "Reset", exact: true }).click();
    await expect(page.getByRole("heading", { name: "Quizmaster" })).toBeVisible();
    await openRound(page, ["Reds"]);
    await expectCovered(page);
  });

  test("works with one team and with no teams", async ({ page }) => {
    await openRound(page, ["Solo"]);
    await tile(page, 1).click();
    await expect(turn(page)).toHaveText("Solo");
    await stop(page, "Solo").click();
    await right(page).click();
    await expectScores(page, { Solo: 10 });

    await openRound(page, []);
    await tile(page, 1).click();
    await stop(page, "Everyone").click();
    await wrong(page).click();
    await tile(page, 2).click();
    await stop(page, "Everyone").click();
    await right(page).click();
    await expect(page.getByText("Pigs in blankets")).toBeVisible();
  });

  test("a zoom clue starts concealed and zooms out in nine steps worth 10 down to 2", async ({ page }) => {
    await openRound(page, ["Reds", "Blues"], 3, NEWS);
    await expect(page.getByRole("heading", { name: "Which animal’s year began at Chinese New Year in 2026?" })).toBeVisible();
    await expect(closeUp(page)).toHaveCSS("opacity", "1");
    await expect(stop(page, "Reds")).toBeDisabled();
    await expect(page.getByText(/zoom out from a close-up/)).toBeVisible();
    await page.keyboard.press("5");
    await expect(closeUp(page)).toBeEnabled();

    await closeUp(page).click();
    const scales = [await pictureScale(page)];
    for (const value of [9, 8, 7, 6, 5, 4, 3, 2]) {
      await zoomOut(page).click();
      await expect(points(page)).toHaveText(`${value}points`);
      scales.push(await pictureScale(page));
    }
    expect([...scales].sort((a, b) => b - a)).toEqual(scales);
    expect(new Set(scales).size).toBe(9);
    expect(scales[8]).toBe(1);
    await expect(zoomOut(page)).toHaveCount(0);

    await stop(page, "Blues").click();
    await right(page).click();
    await expectScores(page, { Reds: 0, Blues: 2 });
  });

  test("a zoom clue locks on stop, blocks a wrong team and shows the whole picture when won", async ({ page }) => {
    await openRound(page, ["Reds", "Blues"], 0, SPORT);
    await expect(turn(page)).toHaveText("Blues");
    await page.keyboard.press("z");
    await expect(turn(page)).toHaveText("Reds");
    await stop(page, "Reds").click();
    await expect(zoomOut(page)).toHaveCount(0);
    await page.keyboard.press("z");
    await expect(points(page)).toHaveText("10points");
    await wrong(page).click();
    await expect(stop(page, "Reds")).toBeDisabled();
    await expect(page.getByText("Badminton")).toHaveCount(0);

    await page.keyboard.press("z");
    await page.reload();
    await expect(points(page)).toHaveText("9points");
    await stop(page, "Reds").click();
    await right(page).click();
    await expect(page.getByText("Badminton", { exact: true })).toBeVisible();
    expect(await pictureScale(page)).toBe(1);
    await expectScores(page, { Reds: 9, Blues: 0 });
  });

  test("double clicking zoom out only takes one step", async ({ page }) => {
    await openRound(page, ["Reds"], 0, SPORT);
    await closeUp(page).click();
    await zoomOut(page).dblclick();
    await expect(points(page)).toHaveText("9points");
  });

  test("mixed categories move between ordinary, zoom and tile questions", async ({ page }) => {
    await openRound(page, ["Reds", "Blues", "Greens"], 1, MUSIC);
    await expect(page.getByRole("button", { name: /Reveal Answer/ })).toBeVisible();
    await page.keyboard.press("Space");
    await expect(page.getByText("Award 10 points:")).toBeVisible();
    await page.getByRole("button", { name: "Reds" }).click();
    await page.keyboard.press("ArrowRight");

    await expect(page.getByRole("heading", { name: "Which Spice Girl is this?" })).toBeVisible();
    await expectCovered(page);
    await expect(turn(page)).toHaveText("Greens");
    await tile(page, 1).click();
    await tile(page, 2).click();
    await stop(page, "Blues").click();
    await right(page).click();
    await expectScores(page, { Reds: 10, Blues: 9, Greens: 0 });

    await page.keyboard.press("ArrowRight");
    await expect(page.getByRole("button", { name: /Reveal Answer/ })).toBeVisible();
    await expect(page.getByText("Award 10 points:")).toHaveCount(0);
    await page.keyboard.press("ArrowLeft");
    await expect(result(page)).toHaveText("Blues: +9 points");
  });

  test("every interactive clue has a picture", async ({ page }) => {
    await page.goto("/");
    const names = [
      "year-animal",
      "masked-sport",
      "spice-girl",
      "sandwich-filling",
      "gloomy-animal",
      "crowned-peak",
      "snowman-song",
      ...Array.from({ length: 8 }, (_, i) => `catchphrase-${i + 1}`),
    ];
    for (const name of names) {
      const response = await page.request.get(`/images/quiz/2026/${name}.webp`);
      expect(response.headers()["content-type"], name).toBe("image/webp");
    }
  });

  test("tiles switch instantly when reduced motion is preferred", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await openRound(page, ["Reds"]);
    await expect(tile(page, 1)).toHaveCSS("transition-property", "none");
  });
});
