export type Player = {
  id: string
  name: string
  color: string
}

export type Round = {
  id: string
  scores: Record<string, number>
}

export type Session = {
  id: string
  name: string
  players: Player[]
  rounds: Round[]
  createdAt: number
}
