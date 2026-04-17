import { memo, useState } from 'react'
import { useScore } from '@/hooks/use-score'
import { useStore } from '@/store/use-store'

const colors = {
  surface: 'var(--color-bg-surface)',
  accentCyan: 'var(--color-accent-cyan)',
  text: 'var(--color-text-primary)',
}

interface Props {
  sessionId: string
  roundId: string
  playerId: string
}

const ScoreCell = memo(({ sessionId, roundId, playerId }: Props) => {
  const score = useScore(sessionId, roundId, playerId)
  const setScore = useStore(s => s.setScore)
  const [editing, setEditing] = useState(false)
  const [val, setVal] = useState('')

  const commit = (n: number) => {
    setScore(sessionId, roundId, playerId, n)
    setEditing(false)
  }

  if (editing) {
    return (
      <td className="p-0 min-w-[90px]">
        <div className="flex items-center justify-center gap-0.5 px-1 py-1">
          <button
            onClick={() => commit(score - 1)}
            className="w-8 h-8 flex items-center justify-center text-xl font-bold rounded"
            style={{ color: colors.accentCyan }}
            onMouseEnter={e => e.currentTarget.style.backgroundColor = colors.surface}
            onMouseLeave={e => e.currentTarget.style.backgroundColor = 'transparent'}
          >
            −
          </button>
          <input
            autoFocus
            type="number"
            inputMode="numeric"
            value={val}
            onChange={e => setVal(e.target.value)}
            onBlur={() => commit(isNaN(Number(val)) ? score : Number(val))}
            onKeyDown={e => {
              if (e.key === 'Enter') commit(isNaN(Number(val)) ? score : Number(val))
              if (e.key === 'Escape') setEditing(false)
            }}
            className="w-14 text-center text-sm rounded py-1 outline-none border"
            style={{
              fontFamily: "'Space Mono', monospace",
              backgroundColor: colors.surface,
              color: colors.text,
              borderColor: colors.accentCyan,
            }}
          />
          <button
            onClick={() => commit(score + 1)}
            className="w-8 h-8 flex items-center justify-center text-xl font-bold rounded"
            style={{ color: colors.accentCyan }}
            onMouseEnter={e => e.currentTarget.style.backgroundColor = colors.surface}
            onMouseLeave={e => e.currentTarget.style.backgroundColor = 'transparent'}
          >
            +
          </button>
        </div>
      </td>
    )
  }

  return (
    <td
      onClick={() => { setEditing(true); setVal(String(score)) }}
      className="text-center cursor-pointer min-w-[90px] py-3 px-4 transition-colors select-none"
      onMouseEnter={e => e.currentTarget.style.backgroundColor = colors.surface}
      onMouseLeave={e => e.currentTarget.style.backgroundColor = 'transparent'}
    >
      <span
        key={score}
        className="text-sm inline-block animate-score-pulse"
        style={{ fontFamily: "'Space Mono', monospace", color: colors.text }}
      >
        {score}
      </span>
    </td>
  )
})

ScoreCell.displayName = 'ScoreCell'
export default ScoreCell
