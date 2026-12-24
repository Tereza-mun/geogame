import type { Mode, Player, Question, Session } from './types'

// Pure functions: they take a session and return a new one. The screens and
// (later) a multiplayer server can share exactly the same rules.

export function createSession(input: {
  seed: string
  mode: Mode
  continent?: Session['continent']
  questions: Question[]
  players: Player[]
}): Session {
  return {
    ...input,
    answers: Object.fromEntries(input.players.map((p) => [p.id, []])),
    current: 0,
    phase: 'question',
  }
}

/** Records an answer. The correct one is revealed once every player has answered. */
export function submitAnswer(session: Session, playerId: string, option: number): Session {
  const given = session.answers[playerId]
  const question = session.questions[session.current]
  if (session.phase !== 'question' || !given || !question) return session
  if (given.length > session.current) return session // already answered
  if (!Number.isInteger(option) || option < 0 || option >= question.options.length) return session

  const answers = { ...session.answers, [playerId]: [...given, option] }
  const everyoneAnswered = session.players.every((p) => answers[p.id]!.length > session.current)
  return { ...session, answers, phase: everyoneAnswered ? 'reveal' : 'question' }
}

export function nextQuestion(session: Session): Session {
  if (session.phase !== 'reveal') return session
  if (session.current + 1 >= session.questions.length) return { ...session, phase: 'finished' }
  return { ...session, current: session.current + 1, phase: 'question' }
}

export function scoreOf(session: Session, playerId: string): number {
  return (session.answers[playerId] ?? []).filter((a, i) => a === session.questions[i]!.correctIndex).length
}

export function mistakesOf(session: Session, playerId: string) {
  return (session.answers[playerId] ?? []).flatMap((option, i) => {
    const question = session.questions[i]!
    return option === question.correctIndex ? [] : [{ question, answer: question.options[option]! }]
  })
}
