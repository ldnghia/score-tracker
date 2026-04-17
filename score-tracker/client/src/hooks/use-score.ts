import { useStore } from '@/store/use-store'

export function useScore(sessionId: string, roundId: string, playerId: string) {
  return useStore(s =>
    s.sessions.find(x => x.id === sessionId)
      ?.rounds.find(r => r.id === roundId)
      ?.scores[playerId] ?? 0
  )
}
