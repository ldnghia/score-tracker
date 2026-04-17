import { useStore } from '@/store/use-store'

const colors = {
  accentOrange: 'var(--color-accent-orange)',
}

interface Props {
  sessionId: string
  onAfterAdd?: () => void
}

export default function AddRoundButton({ sessionId, onAfterAdd }: Props) {
  const addRound = useStore(s => s.addRound)

  const handleClick = async () => {
    await addRound(sessionId)
    onAfterAdd?.()
  }

  return (
    <button
      onClick={handleClick}
      className="font-semibold text-sm px-4 py-2 rounded-lg active:scale-95 transition-all"
      style={{
        backgroundColor: colors.accentOrange,
        color: '#FFFFFF',
      }}
      onMouseEnter={e => e.currentTarget.style.backgroundColor = '#e55a25'}
      onMouseLeave={e => e.currentTarget.style.backgroundColor = colors.accentOrange}
    >
      + Thêm hiệp
    </button>
  )
}
