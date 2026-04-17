import { useState } from 'react'
import { useStore } from '@/store/use-store'

const COLORS = ['#FF6B35', '#00D9FF', '#A8FF00', '#FF3B3B', '#FFD600', '#C77DFF', '#00FFB3', '#FF69B4']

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

export default function PlayerManager() {
  const players = useStore(s => s.players)
  const addPlayer = useStore(s => s.addPlayer)
  const updatePlayer = useStore(s => s.updatePlayer)
  const deletePlayer = useStore(s => s.deletePlayer)

  const [name, setName] = useState('')
  const [color, setColor] = useState(COLORS[0])
  const [editId, setEditId] = useState<string | null>(null)
  const [editName, setEditName] = useState('')

  const handleAdd = () => {
    if (!name.trim()) return
    addPlayer({ name: name.trim(), color })
    setName('')
  }

  const handleEditSave = (id: string, fallback: string) => {
    updatePlayer(id, { name: editName.trim() || fallback })
    setEditId(null)
  }

  return (
    <section>
      <h2
        className="text-xs uppercase tracking-wider mb-3 font-semibold"
        style={{ fontFamily: "'Outfit', sans-serif", color: colors.muted }}
      >
        Người Chơi
      </h2>

      <ul className="space-y-2 mb-3">
        {players.length === 0 && (
          <li className="text-sm italic" style={{ color: colors.muted }}>
            Chưa có người chơi — thêm bên dưới
          </li>
        )}
        {players.map(p => (
          <li
            key={p.id}
            className="rounded-lg px-3 py-2.5 flex items-center gap-3"
            style={{ backgroundColor: colors.card }}
          >
            <span className="w-3.5 h-3.5 rounded-full flex-shrink-0" style={{ backgroundColor: p.color }} />

            {editId === p.id ? (
              <input
                autoFocus
                value={editName}
                onChange={e => setEditName(e.target.value)}
                onBlur={() => handleEditSave(p.id, p.name)}
                onKeyDown={e => {
                  if (e.key === 'Enter') handleEditSave(p.id, p.name)
                  if (e.key === 'Escape') setEditId(null)
                }}
                className="flex-1 text-sm rounded px-2 py-1 outline-none"
                style={{
                  fontFamily: "'Outfit', sans-serif",
                  backgroundColor: colors.surface,
                  color: colors.text,
                }}
              />
            ) : (
              <span className="flex-1 text-sm" style={{ fontFamily: "'Outfit', sans-serif", color: colors.text }}>
                {p.name}
              </span>
            )}

            <button
              onClick={() => { setEditId(p.id); setEditName(p.name) }}
              className="text-xs px-2 py-1 transition-colors"
              style={{ color: colors.muted }}
              onMouseEnter={e => e.currentTarget.style.color = colors.text}
              onMouseLeave={e => e.currentTarget.style.color = colors.muted}
            >
              Sửa
            </button>
            <button
              onClick={() => deletePlayer(p.id)}
              className="text-xs px-2 py-1 opacity-60 hover:opacity-100 transition-opacity"
              style={{ color: colors.danger }}
            >
              ✕
            </button>
          </li>
        ))}
      </ul>

      <div className="rounded-lg p-3 space-y-2" style={{ backgroundColor: colors.card }}>
        <input
          value={name}
          onChange={e => setName(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && handleAdd()}
          placeholder="Tên người chơi..."
          className="w-full text-sm rounded px-3 py-2 outline-none"
          style={{
            fontFamily: "'Outfit', sans-serif",
            backgroundColor: colors.surface,
            color: colors.text,
          }}
        />
        <div className="flex items-center gap-2">
          <div className="flex gap-1.5 flex-wrap flex-1">
            {COLORS.map(c => (
              <button
                key={c}
                onClick={() => setColor(c)}
                className="w-6 h-6 rounded-full border-2 transition-transform"
                style={{
                  backgroundColor: c,
                  borderColor: color === c ? colors.text : 'transparent',
                  transform: color === c ? 'scale(1.15)' : 'scale(1)',
                }}
                title={c}
              />
            ))}
          </div>
          <button
            onClick={handleAdd}
            disabled={!name.trim()}
            className="font-semibold text-sm px-4 py-1.5 rounded-lg transition-colors"
            style={{
              fontFamily: "'Outfit', sans-serif",
              backgroundColor: colors.accentOrange,
              color: '#FFFFFF',
            }}
            onMouseEnter={e => e.currentTarget.style.backgroundColor = '#e55a25'}
            onMouseLeave={e => e.currentTarget.style.backgroundColor = colors.accentOrange}
          >
            Thêm
          </button>
        </div>
      </div>
    </section>
  )
}
