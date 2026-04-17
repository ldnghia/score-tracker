import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '@/store/use-store'

const colors = {
  bg: 'var(--color-bg-base)',
  card: 'var(--color-bg-card)',
  surface: 'var(--color-bg-surface)',
  accentOrange: 'var(--color-accent-orange)',
  accentCyan: 'var(--color-accent-cyan)',
  danger: 'var(--color-danger)',
  text: 'var(--color-text-primary)',
  muted: 'var(--color-text-muted)',
}

export default function SessionList() {
  const sessions = useStore(s => s.sessions)
  const players = useStore(s => s.players)
  const createSession = useStore(s => s.createSession)
  const deleteSession = useStore(s => s.deleteSession)
  const navigate = useNavigate()

  const [creating, setCreating] = useState(false)
  const [sessionName, setSessionName] = useState('')
  const [selectedIds, setSelectedIds] = useState<string[]>([])
  const [submitting, setSubmitting] = useState(false)

  const toggle = (id: string) =>
    setSelectedIds(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id])

  const handleCreate = async () => {
    if (!sessionName.trim() || selectedIds.length === 0 || submitting) return
    setSubmitting(true)
    try {
      const id = await createSession(sessionName.trim(), selectedIds)
      setCreating(false)
      setSessionName('')
      setSelectedIds([])
      navigate(`/game/${id}`)
    } finally {
      setSubmitting(false)
    }
  }

  const handleCancel = () => {
    setCreating(false)
    setSessionName('')
    setSelectedIds([])
  }

  const sorted = [...sessions].sort((a, b) => b.createdAt - a.createdAt)

  return (
    <section>
      <div className="flex items-center justify-between mb-3">
        <h2
          className="text-xs uppercase tracking-wider font-semibold"
          style={{ fontFamily: "'Outfit', sans-serif", color: colors.muted }}
        >
          Sessions
        </h2>
        {!creating && (
          <button
            onClick={() => setCreating(true)}
            className="font-semibold text-sm px-4 py-1.5 rounded-lg transition-colors"
            style={{ fontFamily: "'Outfit', sans-serif", backgroundColor: colors.accentOrange, color: '#FFFFFF' }}
            onMouseEnter={e => e.currentTarget.style.backgroundColor = '#e55a25'}
            onMouseLeave={e => e.currentTarget.style.backgroundColor = colors.accentOrange}
          >
            + New Game
          </button>
        )}
      </div>

      {creating && (
        <div className="rounded-lg p-3 mb-4 space-y-3" style={{ backgroundColor: colors.card }}>
          <input
            autoFocus
            value={sessionName}
            onChange={e => setSessionName(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleCreate()}
            placeholder="Game name..."
            className="w-full text-sm rounded px-3 py-2 outline-none"
            style={{
              fontFamily: "'Outfit', sans-serif",
              backgroundColor: colors.surface,
              color: colors.text,
            }}
          />

          <div>
            <p className="text-xs mb-1.5" style={{ fontFamily: "'Outfit', sans-serif", color: colors.muted }}>
              Select players:
            </p>
            {players.length === 0 ? (
              <p className="text-xs italic" style={{ color: colors.muted }}>
                Add players in Players section below
              </p>
            ) : (
              <div className="space-y-1">
                {players.map(p => (
                  <label key={p.id} className="flex items-center gap-2 cursor-pointer py-1">
                    <input
                      type="checkbox"
                      checked={selectedIds.includes(p.id)}
                      onChange={() => toggle(p.id)}
                      className="w-4 h-4 rounded"
                      style={{ accentColor: colors.accentOrange }}
                    />
                    <span className="w-3 h-3 rounded-full flex-shrink-0" style={{ backgroundColor: p.color }} />
                    <span className="text-sm" style={{ fontFamily: "'Outfit', sans-serif", color: colors.text }}>
                      {p.name}
                    </span>
                  </label>
                ))}
              </div>
            )}
          </div>

          <div className="flex gap-2">
            <button
              onClick={handleCancel}
              className="flex-1 text-sm py-2 rounded-lg transition-colors"
              style={{
                fontFamily: "'Outfit', sans-serif",
                color: colors.muted,
                border: `1px solid ${colors.surface}`,
              }}
              onMouseEnter={e => e.currentTarget.style.borderColor = colors.muted}
              onMouseLeave={e => e.currentTarget.style.borderColor = colors.surface}
            >
              Cancel
            </button>
            <button
              onClick={handleCreate}
              disabled={!sessionName.trim() || selectedIds.length === 0 || submitting}
              className="flex-1 font-semibold text-sm py-2 rounded-lg transition-colors"
              style={{
                fontFamily: "'Outfit', sans-serif",
                backgroundColor: colors.accentOrange,
                color: '#FFFFFF',
              }}
              onMouseEnter={e => e.currentTarget.style.backgroundColor = '#e55a25'}
              onMouseLeave={e => e.currentTarget.style.backgroundColor = colors.accentOrange}
            >
              {submitting ? 'Creating...' : 'Create'}
            </button>
          </div>
        </div>
      )}

      {sorted.length === 0 && !creating && (
        <p className="text-sm text-center py-8" style={{ fontFamily: "'Outfit', sans-serif", color: colors.muted }}>
          No games yet — create one!
        </p>
      )}

      <ul className="space-y-2">
        {sorted.map(s => (
          <li
            key={s.id}
            onClick={() => navigate(`/game/${s.id}`)}
            className="rounded-lg p-3 flex items-center gap-3 cursor-pointer transition-colors"
            style={{ backgroundColor: colors.card }}
            onMouseEnter={e => e.currentTarget.style.backgroundColor = colors.surface }
            onMouseLeave={e => e.currentTarget.style.backgroundColor = colors.card }
          >
            <div className="flex-1 min-w-0">
              <p
                className="font-semibold text-sm truncate"
                style={{ fontFamily: "'Outfit', sans-serif", color: colors.text }}
              >
                {s.name}
              </p>
              <p className="text-xs mt-0.5" style={{ fontFamily: "'Outfit', sans-serif", color: colors.muted }}>
                {s.players.length} players · {s.rounds.length} rounds · {new Date(s.createdAt).toLocaleDateString()}
              </p>
              <div className="flex gap-1 mt-1">
                {s.players.map(p => (
                  <span key={p.id} className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: p.color }} />
                ))}
              </div>
            </div>
            <button
              onClick={e => { e.stopPropagation(); deleteSession(s.id) }}
              className="text-xs px-2 py-1 opacity-50 hover:opacity-100 transition-opacity flex-shrink-0"
              style={{ color: colors.danger }}
            >
              ✕
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}
