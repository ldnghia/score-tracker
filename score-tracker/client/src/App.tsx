import { useEffect, useState } from 'react'
import { Routes, Route, Navigate, useNavigate } from 'react-router-dom'
import { useStore } from '@/store/use-store'
import HomePage from '@/pages/home-page'
import GamePage from '@/pages/game-page'
import { parseSharedSession } from '@/utils/export'

export default function App() {
  const darkMode = useStore(s => s.darkMode)
  const init = useStore(s => s.init)
  const createSession = useStore(s => s.createSession)
  const [sharedLoaded, setSharedLoaded] = useState(false)
  const navigate = useNavigate()

  useEffect(() => { init() }, [init])

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.remove('light')
    } else {
      document.documentElement.classList.add('light')
    }
  }, [darkMode])

  useEffect(() => {
    if (sharedLoaded) return

    const sharedData = parseSharedSession()
    const loadSharedSession = async () => {
      if (!sharedData) {
        setSharedLoaded(true)
        return
      }

      try {
        const playerIds = await Promise.all(
          sharedData.players.map(async (p) => {
            const created = await fetch('/api/players', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ name: p.name, color: p.color }),
            }).then(r => r.json())
            return created.id
          })
        )
        const sessionId = await createSession(sharedData.name, playerIds)

        for (const round of sharedData.rounds) {
          for (const [playerId, score] of Object.entries(round.scores)) {
            const playerIdx = playerIds.findIndex(id => id === playerId)
            if (playerIdx !== -1) {
              const actualPlayerId = playerIds[playerIdx]
              await fetch(`/api/sessions/${sessionId}/rounds/${round.id}/scores`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ playerId: actualPlayerId, score }),
              }).then(r => r.json())
            }
          }
        }
        navigate(`/game/${sessionId}`)
      } catch (error) {
        console.error('Failed to load shared session:', error)
        alert('Failed to load shared session. Please try again.')
      } finally {
        setSharedLoaded(true)
      }
    }

    loadSharedSession()
  }, [createSession, navigate, sharedLoaded])

  if (!sharedLoaded) {
    return (
      <div
        className="min-h-screen flex items-center justify-center"
        style={{
          backgroundColor: 'var(--color-bg-base)',
          color: 'var(--color-text-primary)',
        }}
      >
        <p style={{ fontFamily: "'Outfit', sans-serif", color: 'var(--color-text-muted)' }}>
          Loading shared session...
        </p>
      </div>
    )
  }

  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/game/:sessionId" element={<GamePage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
