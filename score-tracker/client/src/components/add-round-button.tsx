import { useStore } from '@/store/use-store'

const colors = {
  accentOrange: 'var(--color-accent-orange)',
}

interface Props {
  sessionId: string
}

export default function AddRoundButton({ sessionId }: Props) {
  const addRound = useStore(s => s.addRound)

  return (
    <button
      onClick={() => addRound(sessionId)}
      className="font-semibold text-sm px-4 py-2 rounded-lg active:scale-95 transition-all"
      style={{
        backgroundColor: colors.accentOrange,
        color: '#FFFFFF',
      }}
      onMouseEnter={e => e.currentTarget.style.backgroundColor = '#e55a25'}
      onMouseLeave={e => e.currentTarget.style.backgroundColor = colors.accentOrange}
    >
      + Add Round
    </button>
  )
}
