import type { Player, Session } from '@/types'

const BASE = '/api'

async function json<T>(res: Response): Promise<T> {
  if (!res.ok) throw new Error(`${res.status} ${res.statusText}`)
  return res.json()
}

const h = { 'Content-Type': 'application/json' }

export const api = {
  players: {
    list: () => fetch(`${BASE}/players`).then(r => json<Player[]>(r)),
    create: (p: Omit<Player, 'id'>) =>
      fetch(`${BASE}/players`, { method: 'POST', headers: h, body: JSON.stringify(p) }).then(r => json<Player>(r)),
    update: (id: string, p: Partial<Omit<Player, 'id'>>) =>
      fetch(`${BASE}/players/${id}`, { method: 'PUT', headers: h, body: JSON.stringify(p) }).then(r => json<{ ok: boolean }>(r)),
    delete: (id: string) =>
      fetch(`${BASE}/players/${id}`, { method: 'DELETE' }).then(r => json<{ ok: boolean }>(r)),
  },
  sessions: {
    list: () => fetch(`${BASE}/sessions`).then(r => json<Session[]>(r)),
    create: (name: string, playerIds: string[]) =>
      fetch(`${BASE}/sessions`, { method: 'POST', headers: h, body: JSON.stringify({ name, playerIds }) }).then(r => json<{ id: string }>(r)),
    delete: (id: string) =>
      fetch(`${BASE}/sessions/${id}`, { method: 'DELETE' }).then(r => json<{ ok: boolean }>(r)),
    addPlayer: (sessionId: string, playerId: string) =>
      fetch(`${BASE}/sessions/${sessionId}/players`, { method: 'POST', headers: h, body: JSON.stringify({ playerId }) }).then(r => json<{ ok: boolean }>(r)),
  },
  rounds: {
    add: (sessionId: string) =>
      fetch(`${BASE}/sessions/${sessionId}/rounds`, { method: 'POST' }).then(r => json<{ id: string }>(r)),
    delete: (sessionId: string, roundId: string) =>
      fetch(`${BASE}/sessions/${sessionId}/rounds/${roundId}`, { method: 'DELETE' }).then(r => json<{ ok: boolean }>(r)),
    setScore: (sessionId: string, roundId: string, playerId: string, score: number) =>
      fetch(`${BASE}/sessions/${sessionId}/rounds/${roundId}/scores`, {
        method: 'PUT', headers: h,
        body: JSON.stringify({ playerId, score }),
      }).then(r => json<{ ok: boolean }>(r)),
  },
}
