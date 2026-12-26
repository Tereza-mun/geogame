export type QuestionType = 'flag' | 'capital' | 'map' | 'currency' | 'language' | 'neighbors'
export type Mode = QuestionType | 'mix' | 'continent'
export type Continent = 'Europe' | 'Asia' | 'Africa' | 'Americas' | 'Oceania'

export interface Country {
  code: string
  name: string
  /** null = left out of the capitals category */
  capital: string | null
  /** Czech currency name shown in the quiz. Empty when the country is left out of the currency quiz. */
  currency: string
  /** Czech language name shown in the quiz. Empty when the country is left out of the language quiz. */
  language: string
  /** Languages of this country. A wrong option must not be one of these. */
  languages: string[]
  region: string
  subregion: string
  /** File name in /flags */
  flag: string
  /** Whether /maps/<code>.svg exists */
  map: boolean
  /** Land neighbours that are also in the quiz. Empty when this quiz does not ask about the country. */
  neighbors: string[]
}

export interface Question {
  type: QuestionType
  countryCode: string
  countryName: string
  options: string[]
  correctIndex: number
  /** For neighbour questions: bit mask of the correct options. */
  correctMask?: number
  image: string
}

export interface Player {
  id: string
  name: string
  avatar?: string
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
  /** Player id whose turn it is for each question. */
  owners: string[]
  /** Chosen option per question, for each player id. Only that question's owner fills the slot. */
  answers: Record<string, number[]>
  current: number
  phase: 'question' | 'reveal' | 'finished'
}
