export type QuestionType = 'flag' | 'capital' | 'map' | 'currency'
export type Mode = QuestionType | 'mix' | 'continent'
export type Continent = 'Europe' | 'Asia' | 'Africa' | 'Americas' | 'Oceania'

export interface Country {
  code: string
  name: string
  /** null = left out of the capitals category */
  capital: string | null
  /** Czech currency name shown in the quiz. Empty when the country is left out of the currency quiz. */
  currency: string
  region: string
  subregion: string
  /** File name in /flags */
  flag: string
  /** Whether /maps/<code>.svg exists */
  map: boolean
}

export interface Question {
  type: QuestionType
  countryCode: string
  countryName: string
  options: string[]
  correctIndex: number
  image: string
}

export interface Player {
  id: string
  name: string
}

/**
 * Complete state of one game. It is plain JSON, so it can later be sent
 * to other phones or stored by a backend without changes.
 */
export interface Session {
  seed: string
  mode: Mode
  /** Set when the round is limited to one continent. */
  continent?: Continent
  questions: Question[]
  players: Player[]
  /** Chosen option per question, for each player id */
  answers: Record<string, number[]>
  current: number
  phase: 'question' | 'reveal' | 'finished'
}
