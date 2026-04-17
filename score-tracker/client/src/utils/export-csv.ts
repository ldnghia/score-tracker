import type { Session } from '@/types'

export function exportSessionCsv(session: Session) {
  const headers = ['Player', ...session.rounds.map((_, i) => `R${i + 1}`), 'Total']
  const rows = session.players.map(p => {
    const scores = session.rounds.map(r => r.scores[p.id] ?? 0)
    const total = scores.reduce((a, b) => a + b, 0)
    return [p.name, ...scores, total]
  })
  const csv = [headers, ...rows].map(r => r.map(v => `"${v}"`).join(',')).join('\n')
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const a = Object.assign(document.createElement('a'), {
    href: url,
    download: `${session.name.replace(/\s+/g, '-')}-scores.csv`,
  })
  a.click()
  URL.revokeObjectURL(url)
}
