import html2canvas from 'html2canvas'
import type { Session, Player, Round } from '@/types'

interface SharedSessionData {
  name: string
  players: Player[]
  rounds: Round[]
}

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

export async function exportSessionPng(session: Session, element: HTMLElement) {
  try {
    const canvas = await html2canvas(element, {
      backgroundColor: getComputedStyle(document.documentElement).getPropertyValue('--color-bg-base'),
      scale: 2,
      logging: false,
    })
    const url = canvas.toDataURL('image/png')
    const a = Object.assign(document.createElement('a'), {
      href: url,
      download: `${session.name.replace(/\s+/g, '-')}-results.png`,
    })
    a.click()
    URL.revokeObjectURL(url)
  } catch (error) {
    console.error('Failed to export screenshot:', error)
    alert('Failed to capture screenshot. Please try again.')
  }
}

export function generateShareLink(session: Session): string {
  const data = JSON.stringify({
    name: session.name,
    players: session.players,
    rounds: session.rounds,
  })
  const encoded = btoa(data)
  const url = new URL(window.location.href)
  return `${url.origin}${url.pathname}?shared=${encoded}`
}

export function parseSharedSession(): SharedSessionData | null {
  const params = new URLSearchParams(window.location.search)
  const shared = params.get('shared')
  if (!shared) return null
  try {
    return JSON.parse(atob(shared))
  } catch {
    return null
  }
}
