import { memo, useState } from 'react'
import { useScore } from '@/hooks/use-score'
import { useStore } from '@/store/use-store'

const colors = {
  surface: 'var(--color-bg-surface)',
  accentCyan: 'var(--color-accent-cyan)',
  text: 'var(--color-text-primary)',
  muted: 'var(--color-text-muted)',
  danger: 'var(--color-danger)',
}

const getScoreColor = (score: number) => {
  if (score > 0) return colors.accentCyan
  if (score < 0) return colors.danger
  return colors.muted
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
    const commitVal = () => commit(val === '' || val === '-' ? score : (parseInt(val, 10) || score))
    // const toggleSign = () => setVal(v => v.startsWith('-') ? v.slice(1) : '-' + v)

    return (
      <td className="p-0 min-w-[90px]">
        <div className="flex items-center justify-center gap-1 px-2 py-1">
          {/* <button
            onClick={toggleSign}
            className="w-7 h-8 flex items-center justify-center text-xs font-bold rounded flex-shrink-0"
            style={{ color: colors.muted, backgroundColor: colors.surface }}
          >
          </button> */}
          <input
            autoFocus
            type="text"
            inputMode="text"
            value={val}
            onChange={e => {
              const v = e.target.value
              if (v === '' || v === '-' || /^-?\d*$/.test(v)) setVal(v)
            }}
            onBlur={commitVal}
            onKeyDown={e => {
              if (e.key === 'Enter') commitVal()
              if (e.key === 'Escape') setEditing(false)
            }}
            className="w-14 text-center rounded py-1 outline-none border"
            style={{
              fontFamily: "'Space Mono', monospace",
              fontSize: '16px',
              backgroundColor: colors.surface,
              color: colors.text,
              borderColor: colors.accentCyan,
            }}
          />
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
        className="text-sm inline-block animate-score-pulse font-semibold"
        style={{ fontFamily: "'Space Mono', monospace", color: getScoreColor(score) }}
      >
        {score}
      </span>
    </td>
  )
})

ScoreCell.displayName = 'ScoreCell'
export default ScoreCell
