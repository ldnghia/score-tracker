import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { serveStatic } from 'hono/bun'

type Player = { id: string; name: string; color: string }
type Round = { id: string; scores: Record<string, number> }
type Session = { id: string; name: string; players: Player[]; rounds: Round[]; createdAt: number }

const app = new Hono()

app.use('*', cors({
  origin: '*',
  credentials: true,
}))

const players: Player[] = []
const sessions: Session[] = []

const generateId = () => Math.random().toString(36).slice(2)

app.get('/api/players', c => c.json(players))

app.post('/api/players', async c => {
  const body = await c.req.json<{ name: string; color: string }>()
  const player = { id: generateId(), ...body }
  players.push(player)
  return c.json(player)
})

app.put('/api/players/:id', async c => {
  const id = c.req.param('id')
  const body = await c.req.json()
  const idx = players.findIndex(p => p.id === id)
  if (idx === -1) return c.json({ ok: false }, 404)
  Object.assign(players[idx], body)
  return c.json({ ok: true })
})

app.delete('/api/players/:id', c => {
  const id = c.req.param('id')
  const idx = players.findIndex(p => p.id === id)
  if (idx === -1) return c.json({ ok: false }, 404)
  players.splice(idx, 1)
  return c.json({ ok: true })
})

app.get('/api/sessions', c => c.json(sessions))

app.post('/api/sessions', async c => {
  const body = await c.req.json<{ name: string; playerIds: string[] }>()
  const sessionPlayers = body.playerIds
    .map(id => players.find(p => p.id === id))
    .filter((p): p is Player => !!p)
  const session: Session = {
    id: generateId(),
    name: body.name,
    players: sessionPlayers,
    rounds: [],
    createdAt: Date.now(),
  }
  sessions.push(session)
  return c.json({ id: session.id })
})

app.delete('/api/sessions/:id', c => {
  const id = c.req.param('id')
  const idx = sessions.findIndex(s => s.id === id)
  if (idx === -1) return c.json({ ok: false }, 404)
  sessions.splice(idx, 1)
  return c.json({ ok: true })
})

app.post('/api/sessions/:sessionId/players', async c => {
  const sessionId = c.req.param('sessionId')
  const session = sessions.find(s => s.id === sessionId)
  if (!session) return c.json({ ok: false }, 404)
  const body = await c.req.json<{ playerId: string }>()
  const player = players.find(p => p.id === body.playerId)
  if (!player) return c.json({ ok: false }, 404)
  if (!session.players.find(p => p.id === body.playerId)) session.players.push(player)
  return c.json({ ok: true })
})

app.post('/api/sessions/:sessionId/rounds', c => {
  const sessionId = c.req.param('sessionId')
  const session = sessions.find(s => s.id === sessionId)
  if (!session) return c.json({ ok: false }, 404)
  const round = { id: generateId(), scores: {} }
  session.rounds.push(round)
  return c.json({ id: round.id })
})

app.delete('/api/sessions/:sessionId/rounds/:roundId', c => {
  const sessionId = c.req.param('sessionId')
  const roundId = c.req.param('roundId')
  const session = sessions.find(s => s.id === sessionId)
  if (!session) return c.json({ ok: false }, 404)
  session.rounds = session.rounds.filter(r => r.id !== roundId)
  return c.json({ ok: true })
})

app.put('/api/sessions/:sessionId/rounds/:roundId/scores', async c => {
  const sessionId = c.req.param('sessionId')
  const roundId = c.req.param('roundId')
  const body = await c.req.json<{ playerId: string; score: number }>()
  const session = sessions.find(s => s.id === sessionId)
  if (!session) return c.json({ ok: false }, 404)
  const round = session.rounds.find(r => r.id === roundId)
  if (!round) return c.json({ ok: false }, 404)
  round.scores[body.playerId] = body.score
  return c.json({ ok: true })
})

// Serve React SPA static files in production
app.use('/*', serveStatic({ root: './public' }))
app.get('/*', serveStatic({ path: './public/index.html' }))

export default app
