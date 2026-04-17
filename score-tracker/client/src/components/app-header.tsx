import { useStore } from '@/store/use-store'

interface Props {
  title: string
  onBack?: () => void
}

export default function AppHeader({ title, onBack }: Props) {
  const darkMode = useStore(s => s.darkMode)
  const toggleDarkMode = useStore(s => s.toggleDarkMode)

  return (
    <header className="sticky top-0 z-30 px-4 py-3 flex items-center gap-2" style={{ backgroundColor: 'var(--color-bg-card)', borderBottom: '1px solid var(--color-bg-surface)' }}>
      {onBack && (
        <button
          onClick={onBack}
          className="px-2 py-1 text-sm transition-colors"
          style={{ color: 'var(--color-text-muted)' }}
          onMouseEnter={e => e.currentTarget.style.color = 'var(--color-text-primary)'}
          onMouseLeave={e => e.currentTarget.style.color = 'var(--color-text-muted)'}
        >
          ← Back
        </button>
      )}
      <h1 className="flex-1 font-bold text-base truncate" style={{ fontFamily: "'Space Mono', monospace", color: 'var(--color-text-primary)' }}>
        {title}
      </h1>
      <button
        onClick={toggleDarkMode}
        className="text-lg px-2 py-1"
        title={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
      >
        {darkMode ? '☀️' : '🌙'}
      </button>
    </header>
  )
}
