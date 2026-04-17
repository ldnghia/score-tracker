import { useStore } from '@/store/use-store'

export function useSession(id: string) {
  return useStore(s => s.sessions.find(x => x.id === id))
}
