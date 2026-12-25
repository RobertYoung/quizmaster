import { AudienceView } from '../context/audienceView'
import { PhoneStage } from './protocol'

// Copies named fields only. Picture addresses stay out because file names can give the answer away.
export function phoneStage(view: AudienceView, isBoardCovered: boolean): PhoneStage {
  if (view.screen === 'intro') return { type: 'waiting', title: view.category.name }
  if (view.screen === 'finished' || view.screen === 'results') return { type: 'finished' }
  if (view.screen !== 'question') return { type: 'lobby' }

  const { question, clue, category, questionNumber, totalQuestions, isAnswerRevealed } = view
  const shared = {
    questionId: question.id,
    questionNumber,
    totalQuestions,
    category: category.name,
    prompt: question.questionText,
  }
  if (clue) {
    const { openedTiles, guessingTeamId, wrongTeamIds, finished } = clue.progress
    return {
      ...shared,
      type: 'buzzer',
      canBuzz: openedTiles.length > 0 && !isBoardCovered,
      openedTiles,
      guessingTeamId,
      wrongTeamIds,
      isFinished: finished,
    }
  }
  return {
    ...shared,
    type: 'answer',
    options: question.type === 'multiple-choice' ? question.options : null,
    isPicture: question.type === 'picture',
    isRevealed: isAnswerRevealed,
    keptRevisions: null,
  }
}
