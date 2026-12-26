import { test as base, expect, devices, Browser, BrowserContext, Page } from "@playwright/test";
import jsQR from "jsqr";
import { publicQuestion } from "../src/context/audienceView";
import { HIDDEN_QUESTION, shownQuestionText } from "../src/context/catchphrase";
import { questionSets } from "../src/data/questions/registry";
import { startService, Service } from "../server/testService";

const Y2026 = "end-of-year-2026";
const NEWS = 0;
const FINALE = 10;
const ZOOM_QUESTION = 3;

interface Seed {
  set?: string;
  category?: number;
  question?: number;
  teams?: string[];
}

const test = base.extend<{ service: Service; openPhone: (url?: string) => Promise<Page> }>({
  // eslint-disable-next-line no-empty-pattern
  service: async ({}, provide) => {
    const service = await startService();
    await provide(service);
    await service.stop();
  },
  openPhone: async ({ browser }: { browser: Browser }, provide) => {
    const contexts: BrowserContext[] = [];
    await provide(async (url) => {
      const context = await browser.newContext(devices["Pixel 7"]);
      contexts.push(context);
      const phone = await context.newPage();
      if (url) await phone.goto(url);
      return phone;
    });
    for (const context of contexts) await context.close();
  },
});

async function seedQuiz(page: Page, service: Service, { set = "example-quiz", category = 0, question = 0, teams = ["Reds", "Blues"] }: Seed = {}) {
  await page.goto(service.hostUrl);
  await page.evaluate(
    ({ set, category, question, names }) => {
      const teams = names.map((name, i) => ({ id: `team-${i}`, name, color: i ? "#3b82f6" : "#ef4444" }));
      const scores = Object.fromEntries(teams.map((t) => [t.id, { teamId: t.id, categoryScores: {}, totalScore: 0 }]));
      localStorage.setItem("quizmaster-page-state", "quiz");
      localStorage.setItem("quizmaster-score-state", JSON.stringify({ teams, scores, questionAwards: {} }));
      localStorage.setItem(
        "quizmaster-quiz-state",
        JSON.stringify({ status: "playing", questionSetId: set, currentCategoryIndex: category, currentQuestionIndex: question })
      );
    },
    { set, category, question, names: teams }
  );
  await page.reload();
}

const button = (page: Page, name: string | RegExp) => page.getByRole("button", { name });
const answers = (page: Page) => page.getByRole("region", { name: "Phone answers" });
const row = (page: Page, team: string) => answers(page).getByRole("listitem", { name: team });
const roomStatus = (page: Page) => page.getByRole("status", { name: "Phone room" });
const answerBox = (phone: Page) => phone.getByRole("textbox", { name: "Your answer" });
const buzzer = (phone: Page) => phone.locator(".buzzer");
const points = (page: Page) => page.getByTestId("catchphrase-points");
const turn = (page: Page) => page.getByTestId("catchphrase-turn");

async function openRoom(page: Page): Promise<string> {
  const dialog = page.getByRole("dialog");
  await button(page, "Settings").click();
  await button(page, "Team phones").click();
  await button(page, "Open phone room").click();
  const link = `${await dialog.getByTestId("join-address").textContent()}/#${await dialog.getByTestId("join-code").textContent()}`;
  await button(page, "Back to the quiz").click();
  await expect(roomStatus(page)).toContainText("Phone room live");
  return link;
}

async function present(page: Page) {
  const popup = page.waitForEvent("popup");
  await button(page, "Present on second screen").click();
  const tv = await popup;
  await expect(page.getByText("TV window connected")).toBeVisible();
  return tv;
}

async function joinTeam(phone: Page, team: string) {
  await button(phone, team).click();
  await expect(phone.locator("p.team")).toHaveText(team);
}

async function sendAnswer(phone: Page, text: string) {
  await answerBox(phone).fill(text);
  await button(phone, "Send answer").click();
  await expect(phone.getByText(`Answer sent: ${text}`)).toBeVisible();
}

async function readQr(page: Page): Promise<string | undefined> {
  const png = (await page.getByRole("img", { name: "QR code to join" }).screenshot()).toString("base64");
  const { data, width, height } = await page.evaluate(async (png) => {
    const image = new Image();
    image.src = `data:image/png;base64,${png}`;
    await image.decode();
    const canvas = Object.assign(document.createElement("canvas"), { width: image.width, height: image.height });
    const context = canvas.getContext("2d")!;
    context.drawImage(image, 0, 0);
    return { data: [...context.getImageData(0, 0, image.width, image.height).data], width: image.width, height: image.height };
  }, png);
  return jsQR(new Uint8ClampedArray(data), width, height)?.data;
}

async function gate(target: Page, url: string, side: "request" | "reply") {
  let settle = (_isLost: boolean) => {};
  let isLost = Promise.resolve(false);
  await target.route(url, async (route) => {
    if (side === "request") {
      await ((await isLost) ? route.abort() : route.continue()).catch(() => {});
      return;
    }
    const response = await route.fetch().catch(() => null);
    await (response && !(await isLost) ? route.fulfill({ response }) : route.abort()).catch(() => {});
  });
  return {
    shut: () => {
      isLost = new Promise((resolve) => (settle = resolve));
    },
    open: () => {
      settle(false);
      isLost = Promise.resolve(false);
    },
    cut: () => {
      settle(true);
      isLost = Promise.resolve(true);
    },
    lose: () => {
      settle(true);
      isLost = Promise.resolve(false);
    },
  };
}

async function readScores(page: Page) {
  const stored = await page.evaluate(() => JSON.parse(localStorage.getItem("quizmaster-score-state")!));
  return Object.fromEntries(
    stored.teams.map((team: { id: string; name: string }) => [team.name, stored.scores[team.id].totalScore])
  );
}

test.describe("Team phones", () => {
  test("teams scan the TV, answer privately and are marked by the host", async ({ page, service, openPhone }) => {
    await page.goto(service.hostUrl);
    await button(page, "Start Quiz").click();
    for (const team of ["Reds", "Blues", "Greens"]) {
      await page.getByRole("textbox").fill(team);
      await button(page, "Add").click();
      await expect(page.getByText(team, { exact: true })).toBeVisible();
    }
    const tv = await present(page);
    await expect(tv.getByText("Example Quiz")).toBeVisible();
    await button(page, "Open phone room").click();
    await expect(roomStatus(page)).toContainText("0 of 3 teams joined");

    const link = await readQr(tv);
    expect(link).toBe(`${await tv.getByTestId("join-address").textContent()}/#${await tv.getByTestId("join-code").textContent()}`);
    expect(await readQr(page)).toBe(link);

    const reds = await openPhone(link);
    await joinTeam(reds, "Reds");
    const blues = await openPhone(link!.split("#")[0]);
    await blues.getByRole("textbox", { name: "Room code" }).fill(link!.split("#")[1]);
    await button(blues, "Next").click();
    await expect(button(blues, "Reds (joined)")).toBeDisabled();
    await joinTeam(blues, "Blues");
    await expect(tv.getByRole("list", { name: "Teams joined" })).toContainText("Blues✓ joined");
    await expect(roomStatus(page)).toContainText("2 of 3 teams joined");

    await page.locator("main, body").getByRole("button", { name: "Start Quiz" }).click();
    await expect(reds.getByRole("heading", { name: "General Knowledge" })).toBeVisible();
    await expect(tv.getByRole("heading", { name: "General Knowledge" })).toBeVisible();
    await button(page, "Start Section").click();
    await expect(reds.getByRole("heading", { name: "What is the capital of France?" })).toBeVisible();

    await sendAnswer(reds, "Lyon");
    await button(reds, "Change answer").click();
    await sendAnswer(reds, "Paris, obviously");
    await sendAnswer(blues, "<b>Lille</b>");
    await expect(answers(page)).toContainText("2 of 2 phones have answered");
    await expect(roomStatus(page)).toBeInViewport();
    await expect(row(page, "Greens")).toContainText("No phone");
    for (const screen of [page, tv, blues]) expect(await screen.content()).not.toContain("Paris, obviously");
    expect(await reds.content()).not.toContain("Lille");

    await button(page, "Show private notes").click();
    await expect(row(page, "Reds")).toContainText("Paris, obviously");
    await expect(row(page, "Blues")).toContainText("<b>Lille</b>");
    await expect(button(page, "Reds right")).toHaveCount(0);
    await button(page, "Lock entries").click();
    await expect(reds.getByText("Answers are locked. Yours is in.")).toBeVisible();
    await button(page, "Reds right").click();
    await button(page, "Reds right").click();
    await button(page, "Blues right").click();
    await button(page, "Blues wrong").click();
    expect(await readScores(page)).toEqual({ Reds: 10, Blues: 0, Greens: 0 });
    await expect(button(page, "Reopen entries")).toHaveCount(0);
    await expect(tv.getByLabel("Points awarded")).toHaveCount(0);

    await page.keyboard.press("Space");
    await expect(tv.getByLabel("Points awarded")).toHaveText("Reds +10");
    expect(await tv.content()).not.toContain("obviously");
    await button(page, "Greens right").click();
    expect(await readScores(page)).toEqual({ Reds: 10, Blues: 0, Greens: 10 });

    for (const shown of ["Question 2 of 5", "Question 3 of 5", "Coming Up", "Question 4 of 5", "Question 5 of 5", "Quiz Complete"]) {
      await page.keyboard.press(shown === "Question 4 of 5" ? "Enter" : "ArrowRight");
      await expect(page.getByText(shown)).toBeVisible();
    }
    await expect(reds.getByText("That is the end of the quiz")).toBeVisible();
    await button(page, "Reveal Scores").click();
    await button(page, "Play Again").click();
    await expect(reds.getByText("You are in!")).toBeVisible();
  });

  test("a shared screen shows no guesses until the reveal, then freezes them", async ({ page, service, openPhone }) => {
    await seedQuiz(page, service, { set: Y2026 });
    const reds = await openPhone(await openRoom(page));
    await joinTeam(reds, "Reds");

    await expect(reds.locator(".option")).toHaveText(["A. Ostriches", "B. Penguins", "C. Emus", "D. Kiwis"]);
    await button(reds, "B. Penguins").click();
    await expect(reds.getByText("Answer sent.")).toBeVisible();
    await expect(button(reds, "B. Penguins")).toHaveAttribute("aria-pressed", "true");
    await expect(row(page, "Reds")).toContainText("Answer in");
    await expect(answers(page)).not.toContainText("Penguins");

    await button(page, "Lock entries").click();
    await expect(button(reds, "C. Emus")).toBeDisabled();
    await button(page, "Reopen entries").click();
    await button(reds, "C. Emus").click();
    await expect(button(reds, "C. Emus")).toHaveAttribute("aria-pressed", "true");

    await page.keyboard.press("Space");
    await expect(row(page, "Reds")).toContainText("C. Emus");
    await expect(button(reds, "B. Penguins")).toBeDisabled();
    await page.keyboard.press("Space");
    await expect(answers(page)).toContainText("Entries locked");
    await expect(button(page, "Reveal Answer")).toBeVisible();
    await expect(button(page, "Reopen entries")).toHaveCount(0);
    await expect(button(reds, "B. Penguins")).toBeDisabled();

    await page.keyboard.press("ArrowRight");
    await sendAnswer(reds, "The Moon");
    await page.keyboard.press("ArrowRight");
    await expect(reds.getByRole("heading", { name: "Which British queen" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Which British queen" })).toBeVisible();
    await page.keyboard.press("ArrowLeft");
    await expect(reds.getByText("Your answer: The Moon")).toBeVisible();
    await expect(answerBox(reds)).toHaveCount(0);
  });

  test("a phone keeps its team through a refresh and a dropped connection", async ({ page, service, openPhone }) => {
    await seedQuiz(page, service);
    const link = await openRoom(page);
    const reds = await openPhone(link);
    await joinTeam(reds, "Reds");
    await sendAnswer(reds, "Paris");
    await reds.reload();
    await expect(reds.locator("p.team")).toHaveText("Reds");
    await expect(reds.getByText("Answer sent: Paris")).toBeVisible();

    await button(reds, "Change answer").click();
    await answerBox(reds).fill("Rome");
    await reds.context().setOffline(true);
    await button(reds, "Send answer").click();
    await expect(reds.getByRole("alert")).toContainText("did not get through");
    await expect(reds.getByText("Reconnecting…")).toBeVisible({ timeout: 20_000 });
    await reds.context().setOffline(false);
    await expect(reds.getByText("Reconnecting…")).toBeHidden();
    await expect(answerBox(reds)).toHaveValue("Rome");
    await page.keyboard.press("Space");
    await expect(row(page, "Reds")).toContainText("Paris");
    await expect(reds.getByText("Your answer: Paris")).toBeVisible();

    const other = await openPhone(link);
    await expect(button(other, "Reds (joined)")).toBeDisabled();
    await button(page, "Show join screen").click();
    await button(page, "Free Reds").click();
    await expect(reds.getByText("The host has freed your team")).toBeVisible();
    await joinTeam(other, "Reds");
    await expect(button(reds, "Reds (joined)")).toBeDisabled();
    await joinTeam(reds, "Blues");
  });

  test("the first STOP freezes the clue and the host judges it", async ({ page, service, openPhone }) => {
    await seedQuiz(page, service, { set: Y2026, category: FINALE });
    const tv = await present(page);
    const link = await openRoom(page);
    const reds = await openPhone(link);
    const blues = await openPhone(link);
    await joinTeam(reds, "Reds");
    await joinTeam(blues, "Blues");
    await expect(buzzer(reds)).toBeDisabled();

    await button(page, "Tile 1").click();
    await button(page, "Tile 2").click();
    await expect(buzzer(reds)).toHaveText("STOP");
    await expect(buzzer(blues)).toHaveText("STOP");
    await Promise.all([reds, blues].map((phone) => buzzer(phone).evaluate((node: HTMLElement) => node.click())));
    await expect(page.getByText("Stop! Now guessing")).toBeVisible();
    const winner = (await turn(page).textContent())!;
    const [first, second, secondName] = winner === "Reds" ? [reds, blues, "Blues"] : [blues, reds, "Reds"];
    await expect(turn(tv)).toHaveText(winner);
    await expect(buzzer(first)).toContainText("You stopped it!");
    await expect(buzzer(second)).toHaveText(`${winner} stopped it`);
    await expect(button(page, "Tile 3")).toBeDisabled();
    await expect(points(tv)).toContainText("9");

    await button(page, "Cancel stop").click();
    await buzzer(first).click();
    await expect(turn(page)).toHaveText(winner);
    await button(page, "✗ Wrong").click();
    await expect(buzzer(first)).toHaveText("Not this time. Wait for the next look");
    await expect(buzzer(first)).toBeDisabled();
    await buzzer(second).click();
    await expect(turn(tv)).toHaveText(secondName);
    await button(page, "✗ Wrong").click();
    await button(page, "Tile 3").click();
    await expect(buzzer(first)).toHaveText("STOP");
    await expect(points(page)).toContainText("8");

    await page.reload();
    await expect(roomStatus(page)).toContainText("Phone room live");
    await buzzer(second).click();
    await expect(turn(page)).toHaveText(secondName);
    await button(page, "✓ Right").click();
    await expect(tv.getByTestId("catchphrase-result")).toHaveText(`${secondName}: +8 points`);
    await expect(buzzer(first)).toHaveText("This one is over");
    expect(await readScores(page)).toEqual({ [winner]: 0, [secondName]: 8 });
  });

  test("STOP works on zoom questions and waits while the board is covered", async ({ page, service, openPhone }) => {
    await seedQuiz(page, service, { set: Y2026, category: NEWS, question: ZOOM_QUESTION });
    const reds = await openPhone(await openRoom(page));
    await joinTeam(reds, "Reds");
    await expect(buzzer(reds)).toBeDisabled();
    await page.keyboard.press("z");
    await expect(buzzer(reds)).toHaveText("STOP");
    await page.keyboard.press("s");
    await expect(buzzer(reds)).toBeDisabled();
    await page.keyboard.press("s");
    await buzzer(reds).click();
    await expect(turn(page)).toHaveText("Reds");
    await page.keyboard.press("z");
    await expect(points(page)).toContainText("10");
  });

  test("the quiz carries on when the phone service stops", async ({ page, service, openPhone }) => {
    await seedQuiz(page, service);
    const reds = await openPhone(await openRoom(page));
    await joinTeam(reds, "Reds");
    await sendAnswer(reds, "Paris");
    await expect(row(page, "Reds")).toContainText("Answer in");
    await service.stop();
    await expect(reds.getByText("The phone room has closed")).toBeVisible();
    await expect(roomStatus(page)).toContainText("Phone service lost");
    await page.keyboard.press("Space");
    await expect(button(page, "Reveal Answer")).toBeVisible();
    await button(page, "Carry on without phones").click();
    await expect(row(page, "Reds")).toContainText("Paris");
    await page.keyboard.press("Space");
    await expect(button(page, "Reveal Answer")).toBeVisible();
    await page.keyboard.press("Space");
    await button(page, "Reds right").click();
    await button(page, "Close phone room").click();
    await button(page, "Close it now").click();
    await expect(roomStatus(page)).toHaveCount(0);
    await button(page, "Blues").click();
    expect(await readScores(page)).toEqual({ Reds: 10, Blues: 10 });
  });

  test("closing and resetting tidy up every phone", async ({ page, service, openPhone }) => {
    await seedQuiz(page, service);
    const reds = await openPhone(await openRoom(page));
    await joinTeam(reds, "Reds");
    await button(page, "Settings").click();
    await button(page, "Reset Game").click();
    await page.getByRole("button", { name: "Reset", exact: true }).click();
    await expect(reds.getByText("Waiting for the host to add your team.")).toBeVisible();
    await button(page, "Start Quiz").click();
    await page.getByRole("textbox").fill("Golds");
    await button(page, "Add").click();
    await joinTeam(reds, "Golds");

    const second = await page.context().newPage();
    await second.goto(service.hostUrl);
    await button(second, "Control it from here").click();
    await expect(roomStatus(second)).toContainText("1 of 1 teams joined");
    await expect(page.getByRole("alert")).toContainText("moved to another window");
    await button(second, "Close phone room").click();
    await button(second, "Close it now").click();
    await expect(reds.getByText("The phone room has closed")).toBeVisible();
  });

  test("nothing is revealed until the phones are locked, however slow that is", async ({ page, service, openPhone }) => {
    await seedQuiz(page, service, { set: Y2026 });
    const updates = await gate(page, "**/room/update", "request");
    const tv = await present(page);
    const reds = await openPhone(await openRoom(page));
    await joinTeam(reds, "Reds");
    await button(reds, "C. Emus").click();
    await expect(row(page, "Reds")).toContainText("Answer in");

    updates.shut();
    await page.keyboard.press("Space");
    await expect(roomStatus(page)).toContainText("Waiting for the phones");
    await expect(answers(page)).toContainText("Entries open");
    await expect(button(page, "Reds right")).toHaveCount(0);
    await button(reds, "B. Penguins").click();
    await expect(button(reds, "B. Penguins")).toHaveAttribute("aria-pressed", "true");
    await expect(button(page, "Reveal Answer")).toBeVisible();
    await page.keyboard.press("ArrowRight");

    updates.open();
    await expect(button(page, "Hide Answer")).toBeVisible();
    await expect(page.getByText("Question 1 of")).toBeVisible();
    await expect(tv.getByText("Question 1 of")).toBeVisible();
    await expect(row(page, "Reds")).toContainText("B. Penguins");
    await expect(button(reds, "C. Emus")).toBeDisabled();
    await button(page, "Reds right").click();
    expect((await readScores(page)).Reds).toBe(10);
  });

  test("a reveal the phones never confirm changes nothing until the host carries on alone", async ({ page, service, openPhone }) => {
    await seedQuiz(page, service, { set: Y2026 });
    const reds = await openPhone(await openRoom(page));
    await joinTeam(reds, "Reds");
    await button(reds, "C. Emus").click();
    await expect(row(page, "Reds")).toContainText("Answer in");

    await page.route("**/room/update", (route) => route.abort());
    await page.keyboard.press("Space");
    await expect(roomStatus(page)).toContainText("have not confirmed");
    await expect(button(page, "Reveal Answer")).toBeVisible();
    await expect(answers(page)).not.toContainText("Entries locked");
    await page.route("**/room/state*", (route) => route.abort());
    await expect(roomStatus(page)).toContainText("Phone service lost");
    await expect(answers(page)).toContainText("Phones offline");
    await button(reds, "B. Penguins").click();
    await expect(button(reds, "B. Penguins")).toHaveAttribute("aria-pressed", "true");

    await button(page, "Carry on without phones").click();
    await expect(button(page, "Hide Answer")).toBeVisible();
    await expect(answers(page)).toContainText("Using the answers received so far");
    await expect(row(page, "Reds")).toContainText("C. Emus");

    await page.unrouteAll();
    await expect(roomStatus(page)).toContainText("Phone room live");
    await expect(button(reds, "C. Emus")).toHaveAttribute("aria-pressed", "true");
    await expect(button(reds, "B. Penguins")).toBeDisabled();
    await expect(row(page, "Reds")).toContainText("C. Emus");
    await page.keyboard.press("Space");
    await expect(button(page, "Reveal Answer")).toBeVisible();
    await expect(button(page, "Reopen entries")).toHaveCount(0);
  });

  for (const action of ["Tile 2", "Stop: Blues", "Finish unanswered"]) {
    test(`a STOP the host has not seen yet beats “${action}”`, async ({ page, service, openPhone }) => {
      await seedQuiz(page, service, { set: Y2026, category: FINALE });
      const polls = await gate(page, "**/room/state*", "reply");
      const updates = await gate(page, "**/room/update", "reply");
      const reds = await openPhone(await openRoom(page));
      await joinTeam(reds, "Reds");
      await button(page, "Tile 1").click();
      await expect(button(page, "Tile 1")).toBeDisabled();
      await expect(buzzer(reds)).toHaveText("STOP");

      polls.shut();
      updates.shut();
      await buzzer(reds).click();
      await expect(buzzer(reds)).toContainText("You stopped it!");
      await button(page, action).click();
      await expect(roomStatus(page)).toContainText("Waiting for the phones");
      await expect(page.getByText("Stop! Now guessing")).toHaveCount(0);
      updates.open();
      await expect(turn(page)).toHaveText("Reds");
      await expect(points(page)).toContainText("10");
      polls.open();
      await button(page, "✓ Right").click();
      await expect(page.getByTestId("catchphrase-result")).toHaveText("Reds: +10 points");
      expect(await readScores(page)).toEqual({ Reds: 10, Blues: 0 });
    });
  }

  for (const action of ["Stop: Blues", "Tile 2"]) {
    test(`a reply that times out after its move was confirmed cannot cost a team its STOP to “${action}”`, async ({ page, service, openPhone }) => {
      await seedQuiz(page, service, { set: Y2026, category: FINALE });
      const polls = await gate(page, "**/room/state*", "reply");
      const updates = await gate(page, "**/room/update", "reply");
      const link = await openRoom(page);
      const reds = await openPhone(link);
      const blues = await openPhone(link);
      await joinTeam(reds, "Reds");
      await joinTeam(blues, "Blues");
      const failed: string[] = [];
      page.on("requestfailed", (request) => failed.push(new URL(request.url()).pathname));

      updates.shut();
      const timedOut = page.waitForEvent("requestfailed", { predicate: (request) => request.url().includes("/room/update"), timeout: 10_000 });
      await button(page, "Tile 1").click();
      await expect(button(page, "Tile 1")).toBeDisabled();
      await expect(buzzer(reds)).toHaveText("STOP");
      await timedOut;
      await page.evaluate(() => new Promise(requestAnimationFrame));
      expect(failed).toEqual(["/room/update"]);
      expect(await roomStatus(page).textContent()).toContain("Phone room live");

      polls.cut();
      await buzzer(reds).click();
      await expect(buzzer(reds)).toContainText("You stopped it!");
      await expect(roomStatus(page)).toContainText("Phone service lost");
      updates.cut();
      await button(page, action).click();
      await expect(roomStatus(page)).toContainText("have not confirmed");
      await expect(page.getByText("Stop! Now guessing")).toHaveCount(0);
      await expect(button(page, "Tile 2")).toBeEnabled();
      await expect(buzzer(reds)).toContainText("You stopped it!");

      updates.open();
      await expect(turn(page)).toHaveText("Reds");
      await expect(points(page)).toContainText("10");
      polls.open();
      await expect(roomStatus(page)).toContainText("2 of 2 teams joined");
      await button(page, "✓ Right").click();
      await expect(page.getByTestId("catchphrase-result")).toHaveText("Reds: +10 points");
      expect(await readScores(page)).toEqual({ Reds: 10, Blues: 0 });
    });
  }

  test("a move still waiting after a reload can be carried on alone", async ({ page, service, openPhone }) => {
    await seedQuiz(page, service);
    const reds = await openPhone(await openRoom(page));
    await joinTeam(reds, "Reds");
    await page.route("**/room/*", (route) => route.abort());
    await page.keyboard.press("Space");
    await expect(roomStatus(page)).toContainText("have not confirmed");
    await page.reload();
    await expect(roomStatus(page)).toContainText("have not confirmed");
    await expect(button(page, "Reveal Answer")).toBeVisible();
    await button(page, "Carry on without phones").click();
    await expect(button(page, "Hide Answer")).toBeVisible();
    await page.keyboard.press("ArrowRight");
    await expect(page.getByText("Question 2 of 5")).toBeVisible();
  });

  for (const route of ["a poll", "a retry", "a reload", "a reload that cannot reach the service at first"]) {
    test(`a wrong mark whose reply is lost still counts before the next STOP, learned from ${route}`, async ({ page, service, openPhone }) => {
      await seedQuiz(page, service, { set: Y2026, category: FINALE });
      const polls = await gate(page, "**/room/state*", "reply");
      const updates = await gate(page, "**/room/update", "reply");
      const link = await openRoom(page);
      const reds = await openPhone(link);
      const blues = await openPhone(link);
      await joinTeam(reds, "Reds");
      await joinTeam(blues, "Blues");
      await button(page, "Tile 1").click();
      const stopShared = page.waitForResponse((reply) => reply.request().postData()?.includes('"guessingTeamId":"team-0"') ?? false);
      await buzzer(reds).click();
      await expect(turn(page)).toHaveText("Reds");
      await stopShared;
      await expect(buzzer(blues)).toHaveText("Reds stopped it");

      polls.shut();
      updates.shut();
      await button(page, "✗ Wrong").click();
      await buzzer(blues).click();
      await expect(buzzer(blues)).toContainText("You stopped it!");
      await expect(turn(page)).toHaveText("Reds");
      if (route === "a poll") {
        polls.open();
        await expect(turn(page)).toHaveText("Blues");
        updates.lose();
      } else if (route === "a retry") {
        updates.lose();
        polls.lose();
      } else if (route === "a reload") {
        const reloaded = page.reload();
        updates.lose();
        polls.lose();
        await reloaded;
      } else {
        let failedPolls = 0;
        page.on("requestfailed", (request) => {
          if (request.url().includes("/room/state")) failedPolls++;
        });
        polls.cut();
        updates.cut();
        await page.reload();
        await expect(roomStatus(page)).toContainText("have not confirmed");
        await expect.poll(() => failedPolls).toBeGreaterThan(3);
        await expect(turn(page)).toHaveText("Reds");
        await expect(buzzer(blues)).toContainText("You stopped it!");
        polls.open();
        updates.open();
      }

      await expect(turn(page)).toHaveText("Blues");
      await expect(roomStatus(page)).toContainText("2 of 2 teams joined");
      await expect(buzzer(blues)).toContainText("You stopped it!");
      await expect(buzzer(reds)).toHaveText("Blues stopped it");
      await button(page, "✓ Right").click();
      await expect(page.getByTestId("catchphrase-result")).toHaveText("Blues: +10 points");
      expect(await readScores(page)).toEqual({ Reds: 0, Blues: 10 });
    });
  }

  for (const route of ["a poll", "a retry", "a reload"]) {
    test(`moving on whose reply is lost leaves both questions right, learned from ${route}`, async ({ page, service, openPhone }) => {
      await seedQuiz(page, service);
      const polls = await gate(page, "**/room/state*", "reply");
      const updates = await gate(page, "**/room/update", "reply");
      const reds = await openPhone(await openRoom(page));
      await joinTeam(reds, "Reds");
      await sendAnswer(reds, "Paris");
      await expect(row(page, "Reds")).toContainText("Answer in");

      if (route !== "a poll") polls.shut();
      updates.shut();
      await page.keyboard.press("ArrowRight");
      await expect(reds.getByRole("heading", { name: "Which planet" })).toBeVisible();
      if (route === "a poll") {
        await expect(page.getByText("Question 2 of 5")).toBeVisible();
        updates.lose();
      } else {
        await expect(page.getByText("Question 1 of 5")).toBeVisible();
        const reloaded = route === "a reload" ? page.reload() : null;
        updates.lose();
        polls.lose();
        await reloaded;
      }

      await expect(page.getByText("Question 2 of 5")).toBeVisible();
      await expect(roomStatus(page)).toContainText("1 of 2 teams joined");
      await expect(answers(page)).toContainText("Entries open");
      await button(reds, "B. Mars").click();
      await expect(reds.getByText("Answer sent.")).toBeVisible();
      await page.keyboard.press("ArrowLeft");
      await expect(page.getByText("Question 1 of 5")).toBeVisible();
      await page.keyboard.press("Space");
      await expect(row(page, "Reds")).toContainText("Paris");
      await expect(reds.getByText("Your answer: Paris")).toBeVisible();
    });
  }

  test("carrying on alone keeps every answer the phones had confirmed", async ({ page, service, openPhone }) => {
    await seedQuiz(page, service);
    const reds = await openPhone(await openRoom(page));
    await joinTeam(reds, "Reds");
    await sendAnswer(reds, "Paris");
    await expect(row(page, "Reds")).toContainText("Answer in");
    await page.keyboard.press("ArrowRight");
    await button(reds, "B. Mars").click();
    await expect(row(page, "Reds")).toContainText("Answer in");

    await page.route("**/room/*", (route) => route.abort());
    await page.keyboard.press("ArrowRight");
    await button(page, "Carry on without phones").click();
    await expect(page.getByText("Question 3 of 5")).toBeVisible();
    for (const [number, answer] of [[2, "B. Mars"], [1, "Paris"]]) {
      await page.keyboard.press("ArrowLeft");
      await expect(page.getByText(`Question ${number} of 5`)).toBeVisible();
      await page.keyboard.press("Space");
      await expect(row(page, "Reds")).toContainText(`${answer}`);
    }

    await page.unrouteAll();
    await expect(roomStatus(page)).toContainText("Phone room live");
    await expect(row(page, "Reds")).toContainText("Paris");
    await expect(reds.getByText("Your answer: Paris")).toBeVisible();
    await page.keyboard.press("ArrowRight");
    await expect(reds.getByText("Answers are locked. Yours is in.")).toBeVisible();
    await expect(button(reds, "B. Mars")).toHaveAttribute("aria-pressed", "true");
    await page.keyboard.press("Space");
    await expect(row(page, "Reds")).toContainText("B. Mars");
  });

  test("late STOP replies never undo a newer turn on a phone", async ({ page, service, openPhone }) => {
    await seedQuiz(page, service, { set: Y2026, category: FINALE });
    const link = await openRoom(page);
    const reds = await openPhone(link);
    const blues = await openPhone(link);
    await joinTeam(reds, "Reds");
    await joinTeam(blues, "Blues");
    await button(page, "Tile 1").click();
    await expect(buzzer(reds)).toHaveText("STOP");
    await expect(buzzer(blues)).toHaveText("STOP");

    const won = await gate(reds, "**/stop", "reply");
    const lost = await gate(blues, "**/stop", "reply");
    const bluesPolls = await gate(blues, "**/state*", "reply");
    await blues.reload();
    await expect(buzzer(blues)).toHaveText("STOP");
    for (const reply of [won, lost, bluesPolls]) reply.shut();
    await buzzer(reds).click();
    await expect(turn(page)).toHaveText("Reds");
    await buzzer(blues).click();
    bluesPolls.open();
    await expect(buzzer(blues)).toHaveText("Reds stopped it");
    await button(page, "✗ Wrong").click();
    await expect(buzzer(reds)).toContainText("Not this time");
    await button(page, "Tile 2").click();
    await expect(buzzer(reds)).toHaveText("STOP");
    await expect(buzzer(reds)).toBeEnabled();

    const replies = [reds, blues].map((phone) => phone.waitForResponse("**/stop"));
    won.open();
    lost.open();
    await Promise.all(replies);
    for (const phone of [reds, blues]) {
      await expect(buzzer(phone)).toHaveText("STOP");
      await expect(buzzer(phone)).toBeEnabled();
      await expect(phone.getByRole("alert")).toBeEmpty();
    }
    await buzzer(reds).click();
    await expect(points(page)).toContainText("9");
    await expect(turn(page)).toHaveText("Reds");
  });

  test("a loser's alert goes when the next turn starts", async ({ page, service, openPhone }) => {
    await seedQuiz(page, service, { set: Y2026, category: FINALE });
    const link = await openRoom(page);
    const reds = await openPhone(link);
    const blues = await openPhone();
    const polls = await gate(blues, "**/state*", "reply");
    await blues.goto(link);
    await joinTeam(reds, "Reds");
    await joinTeam(blues, "Blues");
    await button(page, "Tile 1").click();
    await expect(buzzer(blues)).toHaveText("STOP");
    polls.shut();
    await buzzer(reds).click();
    await expect(turn(page)).toHaveText("Reds");
    await buzzer(blues).click();
    await expect(blues.getByRole("alert")).toContainText("Another team got there first");
    await button(page, "Cancel stop").click();
    polls.open();
    await expect(blues.getByRole("alert")).toBeEmpty();
    await expect(buzzer(blues)).toBeEnabled();
  });

  test("freeing a team while its answer is on the way leaves the phone able to join again", async ({ page, service, openPhone }) => {
    await seedQuiz(page, service);
    const link = await openRoom(page);
    const reds = await openPhone(link);
    await joinTeam(reds, "Reds");
    const sent = await gate(reds, "**/answer", "request");
    sent.shut();
    await answerBox(reds).fill("Paris");
    await button(reds, "Send answer").click();
    await expect(button(reds, "Sending…")).toBeVisible();
    await button(page, "Show join screen").click();
    await button(page, "Free Reds").click();
    await expect(reds.getByText("The host has freed your team")).toBeVisible();
    await expect(button(reds, "Blues")).toBeEnabled();
    const refused = reds.waitForResponse("**/answer");
    sent.open();
    expect((await refused).status()).toBe(401);

    const other = await openPhone(link);
    await joinTeam(other, "Blues");
    await expect(button(reds, "Blues (joined)")).toBeDisabled();
    await joinTeam(reds, "Reds");
    await sendAnswer(reds, "Paris");
  });

  test("an unsent answer does not follow a phone to another team", async ({ page, service, openPhone }) => {
    await seedQuiz(page, service);
    const reds = await openPhone(await openRoom(page));
    await joinTeam(reds, "Reds");
    await sendAnswer(reds, "Lyon");
    await button(reds, "Change answer").click();
    await answerBox(reds).fill("Paris, our secret");
    await button(page, "Show join screen").click();
    await button(page, "Free Reds").click();
    await expect(reds.getByText("The host has freed your team")).toBeVisible();
    await joinTeam(reds, "Blues");
    await expect(answerBox(reds)).toHaveValue("");
    await sendAnswer(reds, "Nice");
    await expect(button(reds, "Change answer")).toBeVisible();
  });

  test("only a window with the same game can take over the room", async ({ page, service, openPhone }) => {
    await page.goto(service.hostUrl);
    await button(page, "Start Quiz").click();
    for (const team of ["Reds", "Blues"]) {
      await page.getByRole("textbox").fill(team);
      await button(page, "Add").click();
    }
    await button(page, "Open phone room").click();
    await expect(roomStatus(page)).toContainText("0 of 2 teams joined");
    const link = `${await page.getByTestId("join-address").textContent()}/#${await page.getByTestId("join-code").textContent()}`;
    const reds = await openPhone(link);
    await joinTeam(reds, "Reds");
    const stale = await page.context().newPage();
    await stale.goto(service.hostUrl);
    await expect(button(stale, "Control it from here")).toBeVisible();

    await page.locator("main, body").getByRole("button", { name: "Start Quiz" }).click();
    await button(page, "Start Section").click();
    await sendAnswer(reds, "Paris");
    await expect(row(page, "Reds")).toContainText("Answer in");

    const blank = await openPhone(service.hostUrl);
    await button(blank, "Start Quiz").click();
    await button(blank, "Control it from here").click();
    await expect(blank.getByRole("alert")).toContainText("the room was left as it is");
    await expect(roomStatus(page)).toContainText("1 of 2 teams joined");
    await expect(row(page, "Reds")).toContainText("Answer in");
    await expect(reds.getByText("Answer sent: Paris")).toBeVisible();

    await button(stale, "Control it from here").click();
    await expect(stale.getByRole("heading", { name: "What is the capital of France?" })).toBeVisible();
    await expect(roomStatus(stale)).toContainText("1 of 2 teams joined");
    await expect(row(stale, "Reds")).toContainText("Answer in");
    await expect(page.getByRole("alert")).toContainText("moved to another window");
    await stale.keyboard.press("Space");
    await expect(row(stale, "Reds")).toContainText("Paris");
    await expect(reds.getByText("Your answer: Paris")).toBeVisible();
  });

  test("a covered TV gives phones no early look and playing again starts afresh", async ({ page, service, openPhone }) => {
    await seedQuiz(page, service);
    const tv = await present(page);
    const reds = await openPhone(await openRoom(page));
    await joinTeam(reds, "Reds");
    await sendAnswer(reds, "Paris");
    await page.keyboard.press("s");
    await expect(tv.getByRole("heading", { name: "Scoreboard" })).toBeVisible();
    for (const key of ["ArrowRight", "Space"]) await page.keyboard.press(key);
    await page.keyboard.press("s");
    await expect(tv.getByRole("heading", { name: "What is the capital of France?" })).toBeVisible();
    await expect(reds.getByText("Answer sent: Paris")).toBeVisible();
    await page.keyboard.press("Space");
    await button(page, "Reds right").click();

    for (const shown of ["Question 2 of 5", "Question 3 of 5", "Coming Up", "Question 4 of 5", "Question 5 of 5", "Quiz Complete"]) {
      await page.keyboard.press(shown === "Question 4 of 5" ? "Enter" : "ArrowRight");
      await expect(page.getByText(shown)).toBeVisible();
    }
    await button(page, "Reveal Scores").click();
    await button(page, "Play Again").click();
    expect(await readScores(page)).toEqual({ Reds: 0, Blues: 0 });
    await button(page, "Start Quiz").click();
    await page.locator("main, body").getByRole("button", { name: "Start Quiz" }).click();
    await button(page, "Start Section").click();
    await expect(reds.getByRole("heading", { name: "What is the capital of France?" })).toBeVisible();
    await sendAnswer(reds, "Paris");
    await page.keyboard.press("Space");
    await button(page, "Reds right").click();
    expect(await readScores(page)).toEqual({ Reds: 10, Blues: 0 });
  });

  test("a 2026 picture clue keeps its question from the TV and phones until it is finished", async ({ page, service, openPhone }) => {
    const sets = questionSets.map((set) => ({ id: set.id, questions: set.categories.flatMap((category) => category.questions) }));
    const clues = sets.find((set) => set.id === Y2026)!.questions.filter((question) => question.type === "catchphrase");
    expect(clues).toHaveLength(15);
    for (const clue of clues) {
      expect(JSON.stringify(publicQuestion(clue, false))).not.toContain(clue.questionText);
      expect(publicQuestion(clue, false).questionText).toBe(HIDDEN_QUESTION);
      expect(publicQuestion(clue, true).questionText).toBe(clue.questionText);
      expect(publicQuestion({ ...clue, hideQuestion: undefined }, false).questionText).toBe(clue.questionText);
    }
    for (const question of sets.filter((set) => set.id !== Y2026).flatMap((set) => set.questions)) {
      expect(publicQuestion(question, false).questionText).toBe(question.questionText);
    }

    const [clue] = clues.filter((question) => question.categoryId === "catchphrase-2026");
    await seedQuiz(page, service, { set: Y2026, category: FINALE });
    const tv = await present(page);
    const link = await openRoom(page);
    const phone = await openPhone();
    const received: string[] = [];
    phone.on("response", async (response) => {
      if (response.url().includes("/state")) received.push(await response.text().catch(() => ""));
    });
    await phone.goto(link);
    await joinTeam(phone, "Reds");

    await button(page, "Tile 1").click();
    await expect(buzzer(phone)).toBeEnabled();
    for (const screen of [page, tv, phone]) {
      await expect(screen.getByRole("heading", { name: HIDDEN_QUESTION, exact: true })).toBeVisible();
      expect(await screen.content()).not.toContain(clue.questionText);
      expect(await screen.title()).not.toContain(clue.questionText);
    }
    expect(received.join("\n")).not.toContain(clue.questionText);

    await button(page, "Show private notes").click();
    await expect(page.getByRole("complementary", { name: "Private notes" })).toContainText(clue.questionText);
    expect(await tv.content()).not.toContain(clue.questionText);

    await button(page, "Finish unanswered").click();
    await expect(page.getByRole("heading", { name: clue.questionText, exact: true })).toBeVisible();
    await expect(tv.getByRole("heading", { name: clue.questionText, exact: true })).toBeVisible();
  });

  for (const set of questionSets) {
    test(`phones follow ${set.name} without hearing an answer early`, async ({ page, service, openPhone }) => {
      test.setTimeout(90_000);
      await seedQuiz(page, service, { set: set.id });
      const link = await openRoom(page);
      const phone = await openPhone();
      const received: string[] = [];
      let questionNumber = 0;
      phone.on("response", async (response) => {
        if (response.url().includes("/state")) received.push(await response.text().catch(() => ""));
      });
      await phone.goto(link);
      await joinTeam(phone, "Reds");

      for (const [index, category] of set.categories.entries()) {
        if (index > 0) {
          await expect(phone.getByRole("heading", { name: category.name })).toBeVisible();
          await expect(page.getByText("Coming Up")).toBeVisible();
          await page.keyboard.press("Enter");
        }
        for (const question of category.questions) {
          await expect(page.getByText(`Question ${++questionNumber} of`)).toBeVisible();
          await expect(phone.getByText(`question ${questionNumber} of`)).toBeVisible();
          const prompt = shownQuestionText(question, false);
          await expect(phone.getByRole("heading", { name: prompt, exact: true })).toBeVisible();
          const html = await phone.content();
          expect(html).not.toContain("images/");
          if (prompt !== question.questionText) expect(received.join("\n")).not.toContain(question.questionText);
          if (question.type === "multiple-choice") {
            await expect(phone.locator(".option")).toHaveCount(question.options.length);
          } else if (question.answer.length > 1 && !question.questionText.toLowerCase().includes(question.answer.toLowerCase())) {
            const answer = question.answer.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
            expect(html).not.toMatch(new RegExp(`(?<![\\p{L}\\p{N}])${answer}(?![\\p{L}\\p{N}])`, "u"));
          }
          if (question.type === "catchphrase") {
            await expect(buzzer(phone)).toBeVisible();
            await button(page, "Finish unanswered").click();
            await expect(button(page, "Clue finished")).toBeVisible();
          }
          await page.keyboard.press("ArrowRight");
        }
      }
      await expect(phone.getByText("That is the end of the quiz")).toBeVisible();
      const everything = received.join("\n");
      for (const secret of ["images/", "sourceUrl", "funFact", "correctOption", "acceptable", ...set.categories.flatMap((c) => c.questions.map((q) => `"${q.id}"`))]) {
        expect(everything).not.toContain(secret);
      }
    });
  }

  test("the ordinary app has no phone controls and makes no phone requests", async ({ page }) => {
    const requests: string[] = [];
    page.on("request", (request) => requests.push(request.url()));
    await page.goto("/");
    await button(page, "Settings").click();
    await expect(button(page, "Reset Game")).toBeVisible();
    await expect(button(page, "Team phones")).toHaveCount(0);
    await page.mouse.click(5, 300);
    await button(page, "Start Quiz").click();
    await expect(page.getByRole("heading", { name: "Team Setup" })).toBeVisible();
    await expect(page.getByText("Team phones")).toHaveCount(0);
    expect(requests.filter((url) => url.includes("/room/"))).toEqual([]);
  });
});
