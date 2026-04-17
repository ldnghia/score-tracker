import AppHeader from '@/components/app-header'
import SessionList from '@/components/session-list'
import PlayerManager from '@/components/player-manager'
import { useStore } from '@/store/use-store'

const colors = {
  bg: 'var(--color-bg-base)',
  danger: 'var(--color-danger)',
  text: 'var(--color-text-primary)',
  muted: 'var(--color-text-muted)',
}

export default function HomePage() {
  const loading = useStore(s => s.loading)
  const error = useStore(s => s.error)

  return (
    <div style={{ backgroundColor: colors.bg, color: colors.text, minHeight: '100vh' }}>
      <AppHeader title="Score Tracker" />
      {error && (
        <div
          className="px-4 py-2 text-center"
          style={{
            backgroundColor: 'rgba(220,38,38,0.1)',
            borderBottom: '1px solid rgba(220,38,38,0.3)',
          }}
        >
          <p className="text-sm" style={{ fontFamily: "'Outfit', sans-serif", color: colors.danger }}>
            {error} — make sure the server is running on port 3000
          </p>
        </div>
      )}
      {loading ? (
        <div className="flex items-center justify-center py-20">
          <p className="text-sm" style={{ fontFamily: "'Outfit', sans-serif", color: colors.muted }}>
            Loading...
          </p>
        </div>
      ) : (
        <main className="max-w-2xl mx-auto p-4 space-y-8">
          <SessionList />
          <PlayerManager />
        </main>
      )}
    </div>
  )
}
