# Quizmaster

A presentation-style quiz web application for hosting pub quiz nights and trivia events. Display questions on a shared screen and control the quiz flow with keyboard shortcuts or on-screen controls.

## Features

- **Multiple Question Sets** - Choose from different themed quizzes (Christmas, Football, etc.)
- **Presentation Mode** - Host controls the quiz, showing questions one at a time
- **Presenter Mode** - Questions on the TV, private answers and controls on your laptop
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

### Keyboard Shortcuts

| Key | Action |
|-----|--------|
| Space | Reveal/Hide answer |
| → | Next question |
| ← | Previous question |
| S | Toggle scoreboard |
| F | Toggle fullscreen |
| 1-9 | Open a tile (catchphrase questions) |
| Z | Zoom out (zoom questions) |
| Escape | Hide private notes (presenter mode) |

### Catchphrase and Zoom Questions

Teams take turns to choose a numbered tile or zoom out from a close-up. The first look is worth 10 points and each extra one costs a point, down to 2. When a team calls stop, click its name to lock the board, then mark the guess right or wrong. The answer stays hidden until the clue ends, so the host needs the answers to hand or on screen in presenter mode.

## Testing

```bash
# Run Playwright tests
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
          type: 'text',  // or 'multiple-choice', 'picture' or 'catchphrase'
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
