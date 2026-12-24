import { correctAnswerText, givenAnswerText, isCorrectAnswer } from './questions'
import type { Mode, Player, Question, Session } from './types'

// Pure functions: they take a session and return a new one. The screens and
// (later) a multiplayer server can share exactly the same rules.

export function createSession(input: {
  seed: string
  mode: Mode
  continent?: Session['continent']
  questions: Question[]
  players: Player[]
  owners?: string[]
}): Session {
  const owner = input.players[0]?.id ?? ''
  return {
    ...input,
    owners: input.owners ?? input.questions.map(() => owner),
    answers: Object.fromEntries(input.players.map((p) => [p.id, []])),
    current: 0,
    phase: 'question',
  }
}

export function ownerOf(session: Session, index = session.current) {
  return session.owners[index] ?? session.players[0]?.id ?? ''
}

/** Records the current player's answer and reveals it. */
export function submitAnswer(session: Session, playerId: string, option: number): Session {
  const given = session.answers[playerId]
  const question = session.questions[session.current]
  if (session.phase !== 'question' || !given || !question) return session
  if (ownerOf(session) !== playerId) return session
  if (given[session.current] !== undefined) return session // already answered
  if (!validAnswer(question, option)) return session

  const next = given.slice()
  next[session.current] = option
  return { ...session, answers: { ...session.answers, [playerId]: next }, phase: 'reveal' }
}

export function nextQuestion(session: Session): Session {
  if (session.phase !== 'reveal') return session
  if (session.current + 1 >= session.questions.length) return { ...session, phase: 'finished' }
  return { ...session, current: session.current + 1, phase: 'question' }
}

function validAnswer(question: Question, option: number) {
  if (!Number.isInteger(option)) return false
  if (question.type === 'neighbors') return option >= 0 && option <= 15
  return option >= 0 && option < question.options.length
}

export function scoreOf(session: Session, playerId: string): number {
  return session.questions.filter((question, i) => {
    const answer = session.answers[playerId]?.[i]
    return ownerOf(session, i) === playerId && answer !== undefined && isCorrectAnswer(question, answer)
  }).length
}

export function mistakesOf(session: Session, playerId: string) {
  return session.questions.flatMap((question, i) => {
    const option = session.answers[playerId]?.[i]
    if (ownerOf(session, i) !== playerId || option === undefined || isCorrectAnswer(question, option)) return []
    return [{ question, answer: givenAnswerText(question, option), correct: correctAnswerText(question) }]
  })
}

export function questionsFor(session: Session, playerId: string) {
  return session.owners.filter((owner) => owner === playerId).length
}
