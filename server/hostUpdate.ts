import type { HostUpdate, PhoneStage, RoomTeam } from '../src/room/protocol.ts'
import { Rejected } from './room.ts'

const MAX_TEAMS = 50
const MAX_TEXT_LENGTH = 500

type Fields = Record<string, unknown>

function fail(): never {
  throw new Rejected(400, 'The quiz sent something unexpected')
}

function text(value: unknown): string {
  return typeof value === 'string' ? value.slice(0, MAX_TEXT_LENGTH) : fail()
}

function count(value: unknown): number {
  return Number.isInteger(value) ? (value as number) : fail()
}

function flag(value: unknown): boolean {
  return typeof value === 'boolean' ? value : fail()
}

function revisions(value: unknown): Record<string, number> {
  return Object.fromEntries(Object.entries(fields(value)).slice(0, MAX_TEAMS).map(([id, kept]) => [id, count(kept)]))
}

function list<T>(value: unknown, parse: (item: unknown) => T): T[] {
  return Array.isArray(value) && value.length <= MAX_TEAMS ? value.map(parse) : fail()
}

function fields(value: unknown): Fields {
  return typeof value === 'object' && value !== null ? (value as Fields) : fail()
}

function parseTeam(value: unknown): RoomTeam {
  const { id, name, color } = fields(value)
  return { id: text(id), name: text(name), color: text(color) }
}

function parseStage(value: unknown): PhoneStage {
  const stage = fields(value)
  if (stage.type === 'lobby' || stage.type === 'finished') return { type: stage.type }
  if (stage.type === 'waiting') return { type: 'waiting', title: text(stage.title) }

  const question = {
    questionId: text(stage.questionId),
    questionNumber: count(stage.questionNumber),
    totalQuestions: count(stage.totalQuestions),
    category: text(stage.category),
    prompt: text(stage.prompt),
  }
  if (stage.type === 'answer') {
    return {
      ...question,
      type: 'answer',
      options: stage.options === null ? null : list(stage.options, text),
      isPicture: flag(stage.isPicture),
      isRevealed: flag(stage.isRevealed),
      keptRevisions: stage.keptRevisions === null ? null : revisions(stage.keptRevisions),
    }
  }
  if (stage.type === 'buzzer') {
    return {
      ...question,
      type: 'buzzer',
      canBuzz: flag(stage.canBuzz),
      openedTiles: list(stage.openedTiles, count),
      guessingTeamId: stage.guessingTeamId === null ? null : text(stage.guessingTeamId),
      wrongTeamIds: list(stage.wrongTeamIds, text),
      isFinished: flag(stage.isFinished),
    }
  }
  return fail()
}

export function parseHostUpdate(value: Fields): HostUpdate {
  return {
    gameId: text(value.gameId),
    teams: list(value.teams, parseTeam),
    stage: parseStage(value.stage),
    handledBuzzId: value.handledBuzzId === null ? null : text(value.handledBuzzId),
  }
}
