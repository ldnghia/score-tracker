import { create } from 'zustand'
import { immer } from 'zustand/middleware/immer'
import { api } from '@/lib/api'
import type { Player, Session } from '@/types'

interface StoreState {
  players: Player[]
  sessions: Session[]
  undoStack: Session[]
  darkMode: boolean
  loading: boolean
  error: string | null

  init(): Promise<void>
  addPlayer(p: Omit<Player, 'id'>): Promise<Player>
  updatePlayer(id: string, patch: Partial<Omit<Player, 'id'>>): Promise<void>
  deletePlayer(id: string): Promise<void>
  createSession(name: string, playerIds: string[]): Promise<string>
  addPlayerToSession(sessionId: string, playerId: string): Promise<void>
  deleteSession(id: string): Promise<void>
  addRound(sessionId: string): Promise<void>
  deleteRound(sessionId: string, roundId: string): Promise<void>
  setScore(sessionId: string, roundId: string, playerId: string, score: number): Promise<void>
  undo(): void
  toggleDarkMode(): void
}

const cloneSession = (s: Session): Session => JSON.parse(JSON.stringify(s))

export const useStore = create<StoreState>()(
  immer((set, get) => ({
    players: [],
    sessions: [],
    undoStack: [],
    darkMode: localStorage.getItem('st-dark') !== 'false',
    loading: false,
    error: null,

    init: async () => {
      set(s => { s.loading = true; s.error = null })
      try {
        const [players, sessions] = await Promise.all([api.players.list(), api.sessions.list()])
        set(s => { s.players = players; s.sessions = sessions; s.loading = false })
      } catch {
        set(s => { s.loading = false; s.error = 'Failed to connect to server' })
      }
    },

    addPlayer: async (p) => {
      const created = await api.players.create(p)
      set(s => { s.players.push(created) })
      return created
    },

    updatePlayer: async (id, patch) => {
      set(s => { const p = s.players.find(x => x.id === id); if (p) Object.assign(p, patch) })
      await api.players.update(id, patch)
    },

    deletePlayer: async (id) => {
      set(s => { s.players = s.players.filter(x => x.id !== id) })
      await api.players.delete(id)
    },

    createSession: async (name, playerIds) => {
      const { id } = await api.sessions.create(name, playerIds)
      const [sessions] = await Promise.all([api.sessions.list()])
      set(s => { s.sessions = sessions })
      return id
    },

    addPlayerToSession: async (sessionId, playerId) => {
      await api.sessions.addPlayer(sessionId, playerId)
      const player = get().players.find(p => p.id === playerId)
      if (!player) return
      set(s => {
        const sess = s.sessions.find(x => x.id === sessionId)
        if (sess && !sess.players.find(p => p.id === playerId)) sess.players.push(player)
      })
    },

    deleteSession: async (id) => {
      set(s => { s.sessions = s.sessions.filter(x => x.id !== id) })
      await api.sessions.delete(id)
    },

    addRound: async (sessionId) => {
      const session = get().sessions.find(x => x.id === sessionId)
      if (session) set(s => { s.undoStack = [...s.undoStack.slice(-9), cloneSession(session)] })
      const { id } = await api.rounds.add(sessionId)
      set(s => {
        const sess = s.sessions.find(x => x.id === sessionId)
        if (sess) sess.rounds.unshift({ id, scores: {} })
      })
    },

    deleteRound: async (sessionId, roundId) => {
      set(s => {
        const idx = s.sessions.findIndex(x => x.id === sessionId)
        if (idx === -1) return
        s.undoStack = [...s.undoStack.slice(-9), cloneSession(s.sessions[idx] as unknown as Session)]
        s.sessions[idx].rounds = s.sessions[idx].rounds.filter(r => r.id !== roundId)
      })
      await api.rounds.delete(sessionId, roundId)
    },

    setScore: async (sessionId, roundId, playerId, score) => {
      set(s => {
        const idx = s.sessions.findIndex(x => x.id === sessionId)
        if (idx === -1) return
        s.undoStack = [...s.undoStack.slice(-9), cloneSession(s.sessions[idx] as unknown as Session)]
        const round = s.sessions[idx].rounds.find(r => r.id === roundId)
        if (round) round.scores[playerId] = score
      })
      await api.rounds.setScore(sessionId, roundId, playerId, score)
    },

    undo: () => set(s => {
      const snap = s.undoStack.pop()
      if (!snap) return
      const idx = s.sessions.findIndex(x => x.id === (snap as unknown as Session).id)
      if (idx !== -1) s.sessions[idx] = snap as never
    }),

    toggleDarkMode: () => set(s => {
      s.darkMode = !s.darkMode
      localStorage.setItem('st-dark', String(s.darkMode))
    }),
  }))
)
