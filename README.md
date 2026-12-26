# Quizmaster

A presentation-style quiz web application for hosting pub quiz nights and trivia events. Display questions on a shared screen and control the quiz flow with keyboard shortcuts or on-screen controls.

## Features

- **Multiple Question Sets** - Choose from different themed quizzes (Christmas, Football, etc.)
- **Presentation Mode** - Host controls the quiz, showing questions one at a time
- **Presenter Mode** - Questions on the TV, private answers and controls on your laptop
- **Team Phones** - Each team can answer or press STOP on one phone over your own Wi-Fi
- **Category Intros** - Section intro pages introduce each category before questions begin
- **Multiple Categories** - Each question set contains themed categories with questions
- **Team Scoring** - Track scores for multiple teams with a live scoreboard
- **Keyboard Shortcuts** - Space (reveal answer), arrows (navigate), S (scoreboard), F (fullscreen)
- **Answer Animations** - Smooth reveal animations for dramatic effect
- **Responsive Design** - Large typography optimized for group viewing

## Screenshots

| Home | Team Setup |
|------|------------|
| ![Home](screenshots/01-home.png) | ![Team Setup](screenshots/02-setup.png) |

| Quiz Question | Answer Revealed |
|---------------|-----------------|
| ![Question](screenshots/03-question.png) | ![Answer](screenshots/04-answer.png) |

| Scoreboard | Results |
|------------|---------|
| ![Scoreboard](screenshots/05-scoreboard.png) | ![Results](screenshots/06-results.png) |

| Catchphrase | Zoom |
|-------------|------|
| ![Catchphrase](screenshots/07-catchphrase.jpg) | ![Zoom](screenshots/08-zoom.jpg) |

## Getting Started

```bash
# Install dependencies
pnpm install

# Start development server
pnpm dev

# Build for production (includes TypeScript check)
pnpm build

# Run linter
pnpm lint

# Preview production build
pnpm preview

# Build, then run the quiz with team phones
pnpm phones
```

## Usage

1. **Home** - Select a question set and click "Start Quiz"
2. **Setup** - Add team names (e.g., "Team A", "The Brainiacs")
3. **Quiz** - Navigate through category intros and questions, reveal answers with controls
4. **Results** - View final standings when the quiz ends

### Presenter Mode

Use two screens so the teams never see your answers.

1. Connect the TV and set your displays to extend, not mirror
2. Click "Present on second screen" on the team setup page, on any question or in the settings menu
3. Drag the new Quizmaster TV window onto the TV, then double-click it or press F in it to go full screen
4. Go back to the first window and click "Show private notes" to see the answer, scores and next question

Run the quiz from the first window as usual. The TV follows it and has no controls of its own. Press Escape to hide your notes. Notes also hide when you refresh or when the TV window closes, and "Reopen TV window" carries on from the same place. "Back to one screen" closes the TV window and keeps your game.

- Both windows must be in the same browser on the same computer
- Quizmaster cannot tell which screen a window is on, so check before you show your notes
- Keyboard shortcuts only work in the first window, apart from F
- The TV window hides answers from view, not from someone using its developer tools

### Team Phones

Each team can use one phone to type answers, pick options and press a big STOP button on catchphrase and zoom questions. It needs no login, app or internet connection, only this computer and the phones on the same Wi-Fi. Phones never control the quiz.

```bash
pnpm phones
```

1. Open <http://localhost:4180>, pick a question set and add your teams
2. Under "Team phones", choose the address of your Wi-Fi and click "Open phone room"
3. Teams scan the QR code, or type the address and room code, then tap their team. The TV shows the same join screen in presenter mode
4. Start the quiz. A purple bar stays at the top while the room is live, with "Show join screen" for latecomers and "Close phone room" to end it

The host decides everything. Phones lock when you click "Lock entries", reveal the answer or move on, and the screens only change once the phones have locked. Then you mark each team right or wrong. Teams without a phone are marked in the same list. On one shared screen, guesses stay hidden until you reveal the answer. In presenter mode they also appear beside your private notes, and never on the TV.

The first STOP to reach this computer wins and freezes the clue. The team still answers out loud, and you can always stop the clue yourself. A STOP that arrives before your next tile, zoom or manual stop always counts first. Teams can change an answer until entries lock.

A phone keeps its team after a refresh or a dropped connection. If a phone is lost, or the wrong one joined, click "Free" beside the team on the join screen. If the phones do not confirm something, nothing changes yet. Quizmaster keeps trying, and the purple bar offers "Carry on without phones", which uses the answers received so far. If the service stops, carry on the same way. You can open a new room from the settings menu, and teams join again with the new code. To move the host to another window, choose "Control it from here" there. It only works in a browser that has the same game saved, so an old or blank window cannot disturb the room.

If a phone cannot open the page:

- Check that it is on the same Wi-Fi, not a guest network or mobile data. Many guest networks stop devices from reaching each other
- If your computer asks whether Node may accept incoming connections, allow it on private networks
- Turn off any VPN, or close the room and choose another address

Only use Wi-Fi you trust, because the connection is not encrypted. The quiz itself, with its answers, is only served to this computer. Phones reach a separate small page that opens with the room and is sent only the current question and that team's own answer. Use `node server/main.ts --port 4190 --phone-port 4191` on a built quiz if the usual ports, 4180 and 4181, are busy. Add `--loopback` to try the phone page in another browser on the same computer.

### Keyboard Shortcuts

| Key | Action |
|-----|--------|
| Space | Reveal/Hide answer |
| → | Next question |
| ← | Previous question |
| S | Toggle scoreboard (the quiz waits while it is showing) |
| F | Toggle fullscreen |
| 1-9 | Open a tile (catchphrase questions) |
| Z | Zoom out (zoom questions) |
| P | Play or stop the clip (sound clues) |
| Escape | Hide private notes (presenter mode) |

### Catchphrase and Zoom Questions

Teams take turns to choose a numbered tile or zoom out from a close-up. The first look is worth 10 points and each extra one costs a point, down to 2. When a team calls stop, click its name to lock the board, then mark the guess right or wrong. The answer stays hidden until the clue ends, so the host needs the answers to hand or on screen in presenter mode.

### Sound Clues

A sound clue is a tune that the host plays backwards from the laptop with the Play button or P. Revealing the answer shows the title and plays the tune forwards. The sound comes from the host window only, so in presenter mode send the laptop's sound to the room's speakers. Tunes are written as notes in the question set and made into sound by the browser, so there are no audio files.

## Testing

```bash
# Run the phone service and Playwright tests
pnpm test

# Run tests with interactive UI
pnpm test:ui
```

## Adding Questions

Questions are organized into **Question Sets**, each containing multiple categories. To add a new question set:

1. Create a new file in `src/data/questions/sets/` (e.g., `my-quiz.ts`)
2. Register it in `src/data/questions/registry.ts`

### Question Set Structure

```typescript
import { QuestionSet } from '../../../types'

export const myQuiz: QuestionSet = {
  id: 'my-quiz',
  name: 'My Quiz',
  description: 'A custom quiz description',
  icon: '🎯',
  categories: [
    {
      id: 'category-1',
      name: 'Category Name',
      description: 'Category description shown on intro page',
      icon: '🎬',
      color: '#22c55e',
      questionCount: 5,
      questions: [
        {
          id: 'q1',
          categoryId: 'category-1',
          questionNumber: 1,
          type: 'text',  // or 'multiple-choice', 'picture', 'catchphrase' or 'sound', which also needs tune: { bpm, melody, chords }
          questionText: 'Your question here?',
          answer: 'The answer',
          acceptableAnswers: ['Alternative answer'],  // optional
          points: 10,
        },
      ],
    },
  ],
}
```

## Tech Stack

- React 18 + TypeScript
- Vite
- Tailwind CSS
- Framer Motion
- Playwright (testing)
