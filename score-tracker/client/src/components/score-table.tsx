import { useMemo, type RefObject } from 'react'
import { useStore } from '@/store/use-store'
import ScoreCell from './score-cell'
import type { Session } from '@/types'

interface Props {
  session: Session
  scrollRef?: RefObject<HTMLDivElement | null>
}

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

const getValueColor = (n: number) => {
  if (n > 0) return colors.accentCyan
  if (n < 0) return colors.danger
  return colors.muted
}

export default function ScoreTable({ session, scrollRef }: Props) {
  const deleteRound = useStore(s => s.deleteRound)

  const totals = useMemo(() => {
    const map: Record<string, number> = {}
    for (const p of session.players) {
      map[p.id] = session.rounds.reduce((sum, r) => sum + (r.scores[p.id] ?? 0), 0)
    }
    return map
  }, [session.rounds, session.players])

  const columnTotals = useMemo(() => {
    return session.rounds.map(round =>
      Object.values(round.scores).reduce((sum, score) => sum + score, 0)
    )
  }, [session.rounds])

  const grandTotal = useMemo(() => {
    return columnTotals.reduce((sum, val) => sum + val, 0)
  }, [columnTotals])

  const vals = Object.values(totals)
  const maxTotal = vals.length ? Math.max(...vals) : 0
  const minTotal = vals.length ? Math.min(...vals) : 0
  const canHighlight = session.players.length > 1 && session.rounds.length > 0 && maxTotal !== minTotal

  if (session.rounds.length === 0) {
    return (
      <div className="flex items-center justify-center py-20">
        <p className="text-sm" style={{ color: colors.muted }}>
          Chưa có hiệp nào — nhấn "Thêm hiệp" để bắt đầu
        </p>
      </div>
    )
  }

  const getLeaderBg = (isLeader: boolean, isLoser: boolean) => {
    if (isLeader) return 'rgba(255,107,53,0.08)'
    if (isLoser) return 'rgba(255,59,59,0.08)'
    return undefined
  }

  const getStickyBg = (isLeader: boolean, isLoser: boolean) => {
    if (isLeader) return 'rgba(255,107,53,0.12)'
    if (isLoser) return 'rgba(255,59,59,0.12)'
    return colors.bg
  }

  // const getTotalColor = (isLeader: boolean, isLoser: boolean) => {
  //   if (isLeader) return colors.accentOrange
  //   if (isLoser) return colors.danger
  //   return colors.text
  // }

  return (
    <div ref={scrollRef} className="overflow-x-auto w-full">
      <table className="border-collapse w-max min-w-full">
        <thead>
          <tr style={{ backgroundColor: colors.card, borderBottom: `1px solid ${colors.surface}` }}>
            <th
              className="sticky left-0 z-20 px-3 py-3 text-left text-xs min-w-[80px]"
              style={{ backgroundColor: colors.card, color: colors.muted, fontFamily: "'Outfit', sans-serif" }}
            >
              Người chơi
            </th>
            {session.rounds.map((r, i) => (
              <th key={r.id} className="px-2 py-2 text-center min-w-[90px]">
                <div className="flex flex-col items-center gap-0.5">
                  <span className="text-xs" style={{ color: colors.muted, fontFamily: "'Outfit', sans-serif" }}>
                    R{session.rounds.length - i}
                  </span>
                  <button
                    onClick={() => deleteRound(session.id, r.id)}
                    className="text-xs opacity-50 hover:opacity-100 transition-opacity leading-none"
                    style={{ color: colors.danger }}
                    title="Xóa hiệp"
                  >
                    ✕
                  </button>
                </div>
              </th>
            ))}
            <th
              className="sticky right-0 z-20 px-4 py-3 text-center text-xs min-w-[80px]"
              style={{
                backgroundColor: colors.card,
                color: colors.muted,
                fontFamily: "'Outfit', sans-serif",
                boxShadow: '-4px 0 8px rgba(0,0,0,0.4)',
              }}
            >
              Tổng
            </th>
          </tr>
        </thead>
        <tbody>
          {session.players.map(player => {
            const total = totals[player.id] ?? 0
            const isLeader = canHighlight && total === maxTotal
            const isLoser = canHighlight && total === minTotal

            return (
              <tr
                key={player.id}
                style={{ backgroundColor: getLeaderBg(isLeader, isLoser), borderBottom: `1px solid ${colors.surface}` }}
              >
                <td
                  className="sticky left-0 z-10 px-3 py-3 min-w-[80px]"
                  style={{ backgroundColor: getStickyBg(isLeader, isLoser) }}
                >
                  <div className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full flex-shrink-0" style={{ backgroundColor: player.color }} />
                    <span
                      className="text-sm truncate max-w-[52px]"
                      style={{ fontFamily: "'Outfit', sans-serif", color: colors.text }}
                    >
                      {player.name}
                    </span>
                    {isLeader && <span className="text-xs">👑</span>}
                  </div>
                </td>

                {session.rounds.map(round => (
                  <ScoreCell
                    key={round.id}
                    sessionId={session.id}
                    roundId={round.id}
                    playerId={player.id}
                  />
                ))}

                <td
                  className="sticky right-0 z-10 px-4 py-3 text-center font-bold text-sm"
                  style={{
                    fontFamily: "'Space Mono', monospace",
                    color: getValueColor(total),
                    backgroundColor: getStickyBg(isLeader, isLoser),
                    boxShadow: '-4px 0 8px rgba(0,0,0,0.4)',
                  }}
                >
                  {total}
                </td>
              </tr>
            )
          })}
        </tbody>
        <tfoot>
          <tr style={{ backgroundColor: colors.card, borderTop: `1px solid ${colors.surface}` }}>
            <th
              className="sticky left-0 z-20 px-3 py-3 text-left text-xs font-semibold min-w-[80px]"
              style={{ backgroundColor: colors.card, color: colors.accentCyan, fontFamily: "'Outfit', sans-serif" }}
            >
              Tổng hiệp
            </th>
            {columnTotals.map((total, i) => (
              <th
                key={i}
                className="px-2 py-2 text-center text-xs min-w-[90px]"
                style={{ color: getValueColor(total), fontFamily: "'Space Mono', monospace" }}
              >
                {total}
              </th>
            ))}
            <th
              className="sticky right-0 z-20 px-4 py-3 text-center text-xs font-bold min-w-[80px]"
              style={{
                backgroundColor: colors.card,
                color: getValueColor(grandTotal),
                fontFamily: "'Space Mono', monospace",
                boxShadow: '-4px 0 8px rgba(0,0,0,0.4)',
              }}
            >
              {grandTotal}
            </th>
          </tr>
        </tfoot>
      </table>
    </div>
  )
}
