# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
pnpm dev      # Start development server (http://localhost:5173)
pnpm build    # TypeScript check + production build
pnpm lint     # Run ESLint
pnpm preview  # Preview production build
pnpm phones   # Build and run the quiz with team phones (http://localhost:4180)
pnpm test     # Build, then run phone service tests and Playwright tests
pnpm test:ui  # Run Playwright tests with interactive UI
```

## Architecture

Quizmaster is a presentation-style quiz app built with React + TypeScript + Vite. It's designed for a single device displaying questions to a group, with the host controlling navigation.

### Page Flow

`App.tsx` manages page state directly (no router). Flow: Home → Setup → Quiz (with section intros between categories) → Results

### State Management

Two React Context providers wrap the app:

- **QuizContext** (`src/context/QuizContext.tsx`) - Quiz navigation state: current category/question indices, answer reveal state, section intro display, and question set selection. Rules live in `src/context/quizState.ts`. Uses `useReducer` with actions like `NEXT_QUESTION`, `REVEAL_ANSWER`, `GO_TO_CATEGORY`, `SELECT_QUESTION_SET`, `DISMISS_SECTION_INTRO`.

- **ScoreContext** (`src/context/ScoreContext.tsx`) - Team management and scoring. Handles adding teams, awarding points per category, and leaderboard calculation, with rules in `src/context/scoreState.ts`. Teams level on points share a rank.

### Presenter Mode

`main.tsx` renders `pages/Audience.tsx` instead of `App` when the URL has `?audience`. The host window owns all state and posts an `AudienceView` to the window it opened (`src/context/usePresenter.ts`). `src/context/gameView.ts` builds that view from the game, and `src/context/audienceView.ts` decides what the TV may see, so add new question fields there when they should be public. The audience window never reads or writes game state and goes blank without a live host.

### Team Phones

`server/main.ts` is an optional Node service with no runtime dependencies, run by `pnpm phones`. It serves the built app and host API on loopback only, and a separate listener for `server/phone/` on the chosen LAN address while a room is open. It marks the page it serves with a `quizmaster-phones` meta tag, and without that tag the app shows no phone controls and makes no phone requests.

- `src/room/phoneStage.ts` decides what phones may know. Add new public fields there and in `server/hostUpdate.ts`. The service must never be sent answers or picture addresses
- `server/room.ts` owns seats, entries and STOP order. The host window still owns all game state: `src/room/usePhoneRoom.ts` publishes the current stage and turns a buzz into the usual `STOP` action
- While a room is live, every quiz action goes through `perform` in `App.tsx` and `move` in `usePhoneRoom.ts`. The service must accept the new stage before the reducer runs, so entries freeze before a reveal shows and an earlier STOP refuses a later tile. Never dispatch quiz actions directly from the quiz page
- `/room/update` and `/room/entries` carry an increasing `sequence`, and every reply carries a `serial`. Ignore anything older than what you already have. A lost reply does not mean a refused move: `acceptedSequence` says whether the service took it, and the host settles that before it handles the next STOP. An unsettled move is kept in session storage and stays pending across a reload and failed contact, until the service answers or the host chooses "Carry on without phones". Only that choice lets moves apply without the service, and it lasts until the service is next heard from
- `src/room/protocol.ts` holds the types shared by both sides

### Question Types

Defined in `src/types/question.ts`. Five question types supported:
- `text` - Simple text answer
- `multiple-choice` - Options with correct index highlighted on reveal
- `picture` - Image with text answer
- `catchphrase` - Picture hidden behind nine numbered tiles, or shown as a close-up that zooms out in nine steps when `zoom` is set. Worth fewer points as more is shown. Rules live in `src/context/catchphrase.ts`, per-clue progress in QuizContext and the award in ScoreContext
- `sound` - A tune kept as note data, which the host plays backwards from the question page and forwards at the reveal. `src/sound/tune.ts` renders it with the Web Audio API and `SoundClue` holds the Play button. Only the host window has the tune: `publicQuestion` turns the question into a `text` one, so the TV and phones get the neutral `questionText` and nothing else before the reveal

### Question Data

Questions are organized into **Question Sets**, each containing categories with questions:

- `src/data/questions/registry.ts` - Central registry of all question sets
- `src/data/questions/sets/` - Individual question set files (e.g., `christmas-2025.ts`, `football-2025.ts`)
- `src/data/questions/index.ts` - Re-exports registry functions and provides backward compatibility

Each `QuestionSet` has: id, name, description, icon, and a `categories` array. Each category has: id, name, description, icon, color, questionCount, and a `questions` array.

### Key Components

- `QuestionCard` - Renders question based on type, handles answer reveal animation
- `CatchphraseCard` - Tile or zoom board, stop and guess controls, and answer for `catchphrase` questions
- `SoundClue` - Play and stop button for `sound` questions, shown under the question card on the host's quiz page only
- `HostControls` - Fixed bottom bar with Previous/Reveal/Next buttons and keyboard hint
- `Scoreboard` - Modal overlay showing team rankings
- `PresenterBar` and `PrivateNotes` - Host-only connection status, answers, scores and next question in presenter mode
- `SectionIntro` - Category intro page shown before each category's questions
