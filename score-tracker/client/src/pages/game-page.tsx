import { useRef, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import AppHeader from '@/components/app-header'
import ScoreTable from '@/components/score-table'
import AddRoundButton from '@/components/add-round-button'
import GameResultModal from '@/components/game-result-modal'
import { useSession } from '@/hooks/use-session'
import { useStore } from '@/store/use-store'
import { exportSessionCsv, exportSessionPng } from '@/utils/export'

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

export default function GamePage() {
  const { sessionId } = useParams<{ sessionId: string }>()
  const navigate = useNavigate()
  const session = useSession(sessionId!)
  const undo = useStore(s => s.undo)
  const undoStack = useStore(s => s.undoStack)
  const addPlayer = useStore(s => s.addPlayer)
  const addPlayerToSession = useStore(s => s.addPlayerToSession)
  const scoreTableRef = useRef<HTMLDivElement>(null)
  const tableScrollRef = useRef<HTMLDivElement>(null)
  const [exporting, setExporting] = useState(false)
  const [showResult, setShowResult] = useState(false)
  const [showAddPlayer, setShowAddPlayer] = useState(false)
  const [newPlayerName, setNewPlayerName] = useState('')
  const [newPlayerColor, setNewPlayerColor] = useState(COLORS[0])

  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.href).then(() => {
      alert('Đã copy link!')
    }).catch(() => {
      alert('Copy thất bại. Hãy copy thủ công.')
    })
  }

  const handleAddNewPlayer = async () => {
    if (!newPlayerName.trim()) return
    const created = await addPlayer({ name: newPlayerName.trim(), color: newPlayerColor })
    await addPlayerToSession(sessionId!, created.id)
    setNewPlayerName('')
    setShowAddPlayer(false)
  }

  const handleScreenshot = async () => {
    if (!scoreTableRef.current) return
    setExporting(true)
    await exportSessionPng(session!, scoreTableRef.current)
    setExporting(false)
  }

  if (!session) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: colors.bg }}>
        <div className="text-center">
          <p className="mb-4" style={{ fontFamily: "'Outfit', sans-serif", color: colors.muted }}>
            Không tìm thấy ván chơi
          </p>
          <button
            onClick={() => navigate('/')}
            className="text-sm underline"
            style={{ fontFamily: "'Outfit', sans-serif", color: colors.accentOrange }}
          >
            Về trang chủ
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex flex-col" style={{ backgroundColor: colors.bg, color: colors.text }}>
      <AppHeader title={session.name} onBack={() => navigate('/')} />

      {/* Action bar */}
      <div
        className="px-4 py-2 flex items-center gap-2 flex-wrap"
        style={{ backgroundColor: colors.card, borderBottom: `1px solid ${colors.surface}` }}
      >
        <AddRoundButton
          sessionId={sessionId!}
          onAfterAdd={() => tableScrollRef.current?.scrollTo({ left: 0, behavior: 'smooth' })}
        />
        <button
          onClick={() => setShowResult(true)}
          className="px-3 py-1.5 text-sm rounded-lg font-semibold transition-colors"
          style={{
            fontFamily: "'Outfit', sans-serif",
            backgroundColor: colors.accentOrange,
            color: '#fff',
          }}
        >
          🏆 Kết thúc
        </button>
        <button
          onClick={() => setShowAddPlayer(true)}
          className="px-3 py-1.5 text-sm rounded-lg transition-colors"
          style={{
            fontFamily: "'Outfit', sans-serif",
            border: `1px solid ${colors.surface}`,
            color: colors.muted,
          }}
          onMouseEnter={e => e.currentTarget.style.borderColor = colors.muted}
          onMouseLeave={e => e.currentTarget.style.borderColor = colors.surface}
          onMouseOver={e => e.currentTarget.style.color = colors.text}
          onMouseOut={e => e.currentTarget.style.color = colors.muted}
        >
          + Người chơi
        </button>
        <div className="flex-1" />
        <button
          onClick={undo}
          disabled={undoStack.length === 0}
          className="px-3 py-1.5 text-sm rounded-lg disabled:opacity-30 transition-colors"
          style={{
            fontFamily: "'Outfit', sans-serif",
            border: `1px solid ${colors.surface}`,
            color: colors.muted,
          }}
          onMouseEnter={e => e.currentTarget.style.borderColor = colors.muted}
          onMouseLeave={e => e.currentTarget.style.borderColor = colors.surface}
          onMouseOver={e => e.currentTarget.style.color = colors.text}
          onMouseOut={e => e.currentTarget.style.color = colors.muted}
        >
          ↩ Hoàn tác
        </button>
        <button
          onClick={() => exportSessionCsv(session)}
          className="px-3 py-1.5 text-sm rounded-lg transition-colors"
          style={{
            fontFamily: "'Outfit', sans-serif",
            border: `1px solid ${colors.surface}`,
            color: colors.muted,
          }}
          onMouseEnter={e => e.currentTarget.style.borderColor = colors.muted}
          onMouseLeave={e => e.currentTarget.style.borderColor = colors.surface}
          onMouseOver={e => e.currentTarget.style.color = colors.text}
          onMouseOut={e => e.currentTarget.style.color = colors.muted}
        >
          ↓ CSV
        </button>
        <button
          onClick={handleCopyLink}
          className="px-3 py-1.5 text-sm rounded-lg transition-colors"
          style={{
            fontFamily: "'Outfit', sans-serif",
            border: `1px solid ${colors.surface}`,
            color: colors.muted,
          }}
          onMouseEnter={e => e.currentTarget.style.borderColor = colors.muted}
          onMouseLeave={e => e.currentTarget.style.borderColor = colors.surface}
          onMouseOver={e => e.currentTarget.style.color = colors.text}
          onMouseOut={e => e.currentTarget.style.color = colors.muted}
        >
          🔗 Copy Link
        </button>
        <button
          onClick={handleScreenshot}
          disabled={exporting}
          className="px-3 py-1.5 text-sm rounded-lg disabled:opacity-30 transition-colors"
          style={{
            fontFamily: "'Outfit', sans-serif",
            border: `1px solid ${colors.surface}`,
            color: colors.muted,
          }}
          onMouseEnter={e => e.currentTarget.style.borderColor = colors.muted}
          onMouseLeave={e => e.currentTarget.style.borderColor = colors.surface}
          onMouseOver={e => e.currentTarget.style.color = colors.text}
          onMouseOut={e => e.currentTarget.style.color = colors.muted}
        >
          📷 {exporting ? '...' : 'Chụp màn hình'}
        </button>
      </div>

      <main className="flex-1 overflow-hidden">
        <div ref={scoreTableRef}>
          <ScoreTable session={session} scrollRef={tableScrollRef} />
        </div>
      </main>

      {showResult && (
        <GameResultModal session={session} onClose={() => setShowResult(false)} />
      )}

      {showAddPlayer && (
        <div
          className="fixed inset-0 flex items-center justify-center z-50"
          style={{ backgroundColor: 'rgba(0,0,0,0.6)' }}
          onClick={() => { setShowAddPlayer(false); setNewPlayerName('') }}
        >
          <div
            className="rounded-xl p-5 w-80 space-y-4"
            style={{ backgroundColor: colors.card }}
            onClick={e => e.stopPropagation()}
          >
            <h3 className="text-sm font-semibold uppercase tracking-wider" style={{ fontFamily: "'Outfit', sans-serif", color: colors.muted }}>
              Thêm người chơi vào ván
            </h3>

            <input
              autoFocus
              value={newPlayerName}
              onChange={e => setNewPlayerName(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleAddNewPlayer()}
              placeholder="Tên người chơi..."
              className="w-full text-sm rounded px-3 py-2 outline-none"
              style={{ fontFamily: "'Outfit', sans-serif", backgroundColor: colors.surface, color: colors.text }}
            />

            <div className="flex gap-1.5 flex-wrap">
              {COLORS.map(c => (
                <button
                  key={c}
                  onClick={() => setNewPlayerColor(c)}
                  className="w-6 h-6 rounded-full border-2 transition-transform"
                  style={{
                    backgroundColor: c,
                    borderColor: newPlayerColor === c ? colors.text : 'transparent',
                    transform: newPlayerColor === c ? 'scale(1.15)' : 'scale(1)',
                  }}
                />
              ))}
            </div>

            <button
              onClick={handleAddNewPlayer}
              disabled={!newPlayerName.trim()}
              className="w-full py-2 text-sm font-semibold rounded-lg disabled:opacity-30 transition-colors"
              style={{ fontFamily: "'Outfit', sans-serif", backgroundColor: colors.accentOrange, color: '#fff' }}
            >
              Thêm vào ván
            </button>

            <button
              onClick={() => { setShowAddPlayer(false); setNewPlayerName('') }}
              className="w-full py-1.5 text-sm rounded-lg"
              style={{ fontFamily: "'Outfit', sans-serif", color: colors.muted, border: `1px solid ${colors.surface}` }}
            >
              Hủy
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
