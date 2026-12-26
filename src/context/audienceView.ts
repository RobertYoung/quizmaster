import type { JoinDetails } from '../components/room/JoinPanel'
import { Category, LeaderboardEntry, Question, Team } from '../types'
import { CatchphraseClue, shownQuestionText } from './catchphrase'

export interface QuestionView {
  screen: 'question'
  category: Pick<Category, 'name' | 'icon' | 'color'>
  question: Question
  questionNumber: number
  totalQuestions: number
  isAnswerRevealed: boolean
  awards: { team: Team; points: number }[]
  clue: { progress: CatchphraseClue; teams: Team[]; startingTeamIndex: number; winnerTeamId: string | null } | null
}

export type AudienceView =
  | { screen: 'welcome'; setName: string; setIcon: string; teams: Team[] }
  | { screen: 'join'; setName: string; setIcon: string; teams: Team[]; join: JoinDetails }
  | { screen: 'intro'; category: Category }
  | QuestionView
  | { screen: 'scoreboard'; leaderboard: LeaderboardEntry[] }
  | { screen: 'finished'; totalQuestions: number; teamCount: number }
  | { screen: 'results'; leaderboard: LeaderboardEntry[] }

// Copies named fields rather than removing private ones, so a new question field stays off the TV until it is added here.
export function publicQuestion(question: Question, isRevealed: boolean): Question {
  const { id, categoryId, questionNumber, points } = question
  const shared = {
    id,
    categoryId,
    questionNumber,
    questionText: shownQuestionText(question, isRevealed),
    points,
    answer: isRevealed ? question.answer : '',
    funFact: isRevealed ? question.funFact : undefined,
    answerImageUrl: isRevealed ? question.answerImageUrl : undefined,
    answerImageAlt: isRevealed ? question.answerImageAlt : undefined,
  }

  switch (question.type) {
    case 'text':
    case 'sound':
      return { ...shared, type: 'text' }
    case 'multiple-choice':
      return {
        ...shared,
        type: 'multiple-choice',
        options: question.options,
        correctOptionIndex: isRevealed ? question.correctOptionIndex : -1,
      }
    case 'picture':
      return {
        ...shared,
        type: 'picture',
        imageUrl: question.imageUrl,
        imageAlt: isRevealed ? question.imageAlt : undefined,
      }
    case 'catchphrase':
      return { ...shared, type: 'catchphrase', imageUrl: question.imageUrl, zoom: question.zoom }
  }
}

export function publicCategory({ id, name, description, rules, icon, color, questionCount }: Category): Category {
  return { id, name, description, rules, icon, color, questionCount }
}

export function describeAudienceView(view: AudienceView): string {
  switch (view.screen) {
    case 'welcome':
      return 'Welcome screen'
    case 'join':
      return 'How to join with a phone'
    case 'intro':
      return 'Section intro'
    case 'question':
      if (view.isAnswerRevealed) return 'Question and answer'
      return view.clue ? 'Clue in play, answer hidden' : 'Question, answer hidden'
    case 'scoreboard':
      return 'Scoreboard'
    case 'finished':
      return 'End of quiz, scores hidden'
    case 'results':
      return 'Final results'
  }
}
