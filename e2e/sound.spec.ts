import { test, expect, Page } from "@playwright/test";
import { backwardsTunes2026 } from "../src/data/questions/sets/end-of-year-2026-tunes";
import { endOfYear2026 } from "../src/data/questions/sets/end-of-year-2026";
import { melodyNotes } from "../src/sound/tune";
import { startService } from "../server/testService";

const NEUTRAL = "Name this tune, played backwards";

// Other questions and sections of the set come and go, so each clue is found by its id.
async function seedQuiz(page: Page, id: string, origin = "") {
  const category = endOfYear2026.categories.findIndex((c) => c.questions.some((q) => q.id === id));
  const question = endOfYear2026.categories[category].questions.findIndex((q) => q.id === id);
  await page.goto(`${origin}/`);
  await page.evaluate(
    ({ set, category, question }) => {
      const teams = ["Reds", "Blues"].map((name, i) => ({ id: `team-${i}`, name, color: i ? "#3b82f6" : "#ef4444" }));
      const scores = Object.fromEntries(teams.map((t) => [t.id, { teamId: t.id, categoryScores: {}, totalScore: 0 }]));
      localStorage.setItem("quizmaster-page-state", "quiz");
      localStorage.setItem("quizmaster-score-state", JSON.stringify({ teams, scores, questionAwards: {} }));
      localStorage.setItem(
        "quizmaster-quiz-state",
        JSON.stringify({ status: "playing", questionSetId: set, currentCategoryIndex: category, currentQuestionIndex: question, showingSectionIntro: false })
      );
    },
    { set: endOfYear2026.id, category, question }
  );
  await page.reload();
}

const button = (page: Page, name: string | RegExp) => page.getByRole("button", { name });

// Records the samples of every buffer the page starts, so the tests measure what the host would hear.
async function recordPlayedClips(page: Page) {
  await page.addInitScript(() => {
    const played: Float32Array[] = [];
    Object.assign(window, { played });
    const start = AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start = function (...args) {
      if (this.buffer) played.push(this.buffer.getChannelData(0));
      return start.apply(this, args);
    };
  });
}

const [twinkle, happyBirthday] = backwardsTunes2026;
const secrets = [twinkle.answer, ...(twinkle.acceptableAnswers ?? []), twinkle.tune.melody, twinkle.tune.chords, "melody", "chords", "bpm", "sourceUrl", "wikipedia"];
const TEXT_QUESTION_FIELDS = ["answer", "categoryId", "id", "points", "questionNumber", "questionText", "type"];

function expectNoSecrets(text: string) {
  for (const secret of secrets) expect(text).not.toContain(secret);
}

const playedCount = (page: Page) => page.evaluate(() => (window as unknown as { played: Float32Array[] }).played.length);

test.describe("Sound clues", () => {
  for (const question of backwardsTunes2026) {
    test(`${question.answer} plays backwards, then forwards as its written melody`, async ({ page }) => {
      await recordPlayedClips(page);
      await seedQuiz(page, question.id);
      await expect(page.getByRole("heading", { name: NEUTRAL })).toBeVisible();

      await button(page, /Play backwards/).click();
      await expect.poll(() => playedCount(page)).toBe(1);
      await expect(button(page, /Stop/)).toBeVisible();
      await page.keyboard.press("Space");
      await expect.poll(() => playedCount(page)).toBe(2);
      await expect(page.getByText(question.answer, { exact: true })).toBeVisible();

      const notes = melodyNotes(question.tune);
      const heard = await page.evaluate((notes) => {
        const [backwards, forwards] = (window as unknown as { played: Float32Array[] }).played;
        const isReversed = backwards.length === forwards.length && forwards.every((sample, i) => sample === backwards[backwards.length - 1 - i]);
        const power = (from: number, to: number, midi: number) => {
          const step = (2 * Math.PI * 440 * 2 ** ((midi - 69) / 12)) / 44100;
          let real = 0;
          let imaginary = 0;
          for (let i = from; i < to; i++) {
            real += forwards[i] * Math.cos(step * i);
            imaginary += forwards[i] * Math.sin(step * i);
          }
          return real * real + imaginary * imaginary;
        };
        const pitches = notes.map(({ start, seconds }) => {
          const from = Math.round((start + seconds * 0.15) * 44100);
          const to = Math.round((start + seconds * 0.85) * 44100);
          let loudest = 60;
          for (let midi = 60; midi <= 84; midi++) if (power(from, to, midi) > power(from, to, loudest)) loudest = midi;
          return loudest;
        });
        return { isReversed, pitches, seconds: forwards.length / 44100, peak: forwards.reduce((max, s) => Math.max(max, Math.abs(s)), 0) };
      }, notes);

      expect(heard.isReversed).toBe(true);
      expect(heard.pitches).toEqual(notes.map((note) => note.midi));
      expect(heard.seconds).toBeGreaterThan(9);
      expect(heard.seconds).toBeLessThan(16);
      expect(heard.peak).toBeGreaterThan(0.5);
      expect(heard.peak).toBeLessThanOrEqual(1);
    });
  }

  test("the host can play the clue with or without a TV window, which learns nothing until the reveal", async ({ page, context }) => {
    await context.addInitScript(() => {
      const views: string[] = [];
      Object.assign(window, { views });
      window.addEventListener("message", (e) => {
        if (e.data?.type === "quizmaster-host-view") views.push(JSON.stringify(e.data.view));
      });
    });
    const lastView = async (tv: Page) => JSON.parse((await tv.evaluate(() => (window as unknown as { views: string[] }).views)).at(-1)!);

    await seedQuiz(page, twinkle.id);
    await expect(button(page, /Play backwards/)).toBeVisible();
    await expect(page.getByText("P: Play, Space: Reveal")).toBeVisible();

    await page.keyboard.press("p");
    await expect(button(page, /Stop/)).toBeVisible();
    await page.keyboard.press("s");
    await expect(button(page, /Stop/)).toBeDisabled();
    await page.keyboard.press("p");
    await page.keyboard.press("s");
    await expect(button(page, /Play backwards/)).toBeEnabled();

    const popup = page.waitForEvent("popup");
    await button(page, "Present on second screen").click();
    const tv = await popup;
    await expect(page.getByText("TV window connected")).toBeVisible();
    await expect(tv.getByRole("heading", { name: NEUTRAL })).toBeVisible();
    await expect(tv.getByRole("button", { name: /Play|Stop/ })).toHaveCount(0);

    await page.keyboard.press("p");
    await expect(button(page, /Stop/)).toBeVisible();
    await page.keyboard.press("p");
    await expect(button(page, /Play backwards/)).toBeVisible();

    const hidden = await lastView(tv);
    expect(Object.keys(hidden.question).sort()).toEqual(TEXT_QUESTION_FIELDS);
    expect(hidden.question).toMatchObject({ type: "text", questionText: NEUTRAL, answer: "" });
    expectNoSecrets((await tv.evaluate(() => (window as unknown as { views: string[] }).views)).join("\n"));
    expectNoSecrets(await tv.content());

    await page.keyboard.press("Space");
    await expect(tv.getByText(twinkle.answer, { exact: true })).toBeVisible();
    await expect(button(page, /Stop|Play forwards/)).toBeVisible();
    const shown = await lastView(tv);
    expect(Object.keys(shown.question).sort()).toEqual(TEXT_QUESTION_FIELDS);
    expect(shown.question).toMatchObject({ type: "text", answer: twinkle.answer });
    expect(JSON.stringify(shown)).not.toContain(twinkle.tune.melody);
  });

  test("the phone service is sent an ordinary text question and never the tune", async ({ page }) => {
    const service = await startService();
    try {
      const sent: string[] = [];
      page.on("request", (request) => {
        if (request.url().includes("/room/")) sent.push(request.postData() ?? "");
      });
      await seedQuiz(page, twinkle.id, service.hostUrl);
      await button(page, "Settings").click();
      await button(page, "Team phones").click();
      await button(page, "Open phone room").click();
      await button(page, "Back to the quiz").click();
      await expect(page.getByRole("status", { name: "Phone room" })).toContainText("Phone room live");
      await expect(button(page, /Play backwards/)).toBeVisible();

      await expect.poll(() => sent.some((body) => body.includes(NEUTRAL))).toBe(true);
      const { stage } = JSON.parse(sent.find((body) => body.includes(NEUTRAL))!);
      expect(stage).toMatchObject({ type: "answer", prompt: NEUTRAL, options: null, isPicture: false, isRevealed: false });

      await page.keyboard.press("Space");
      await expect(page.getByText(twinkle.answer, { exact: true })).toBeVisible();
      await expect.poll(() => sent.some((body) => body.includes('"isRevealed":true'))).toBe(true);
      expectNoSecrets(sent.join("\n"));
    } finally {
      await service.stop();
    }
  });

  test("with a phone room open, the next song shows only its own play button", async ({ page }) => {
    const service = await startService();
    try {
      await recordPlayedClips(page);
      await seedQuiz(page, happyBirthday.id, service.hostUrl);
      await button(page, "Settings").click();
      await button(page, "Team phones").click();
      await button(page, "Open phone room").click();
      await button(page, "Back to the quiz").click();
      await expect(page.getByRole("status", { name: "Phone room" })).toContainText("Phone room live");

      await page.keyboard.press("Space");
      await expect(page.getByText(happyBirthday.answer, { exact: true })).toBeVisible();
      await expect.poll(() => playedCount(page)).toBe(1);
      await page.keyboard.press("ArrowRight");
      await expect(page.getByText(happyBirthday.answer, { exact: true })).toHaveCount(0);
      await expect(button(page, /Play backwards/)).toBeVisible();

      const clueButtons = button(page, /Play (back|for)wards|Stop/);
      await expect(clueButtons).toHaveCount(1);
      await expect(clueButtons).toHaveText(/Play backwards/);

      await page.keyboard.press("p");
      await expect(clueButtons).toHaveText(/Stop/);
      await expect.poll(() => playedCount(page)).toBe(2);
      await page.keyboard.press("p");
      await expect(clueButtons).toHaveText(/Play backwards/);
      expect(await playedCount(page)).toBe(2);
    } finally {
      await service.stop();
    }
  });
});
