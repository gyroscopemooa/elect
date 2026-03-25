import Pin from './Pin'

type ComponentBoxProps = {
  name: string
  variant?: 'terminal' | 'device'
  accent?: string
  topPins?: readonly string[]
  bottomPins?: readonly string[]
}

function ComponentBox({
  name,
  variant = 'device',
  accent = '#facc15',
  topPins = [],
  bottomPins = [],
}: ComponentBoxProps) {
  const isTerminal = variant === 'terminal'
  const pinCount = topPins.length + bottomPins.length
  const columns = isTerminal ? Math.max(topPins.length, 10) : Math.max(topPins.length, bottomPins.length, 4)

  return (
    <div
      style={{
        border: '1px solid #334155',
        borderRadius: 18,
        padding: isTerminal ? 12 : 14,
        width: isTerminal ? '100%' : 150,
        minHeight: isTerminal ? undefined : 132,
        background: 'linear-gradient(180deg, #0f172a 0%, #111827 100%)',
        color: 'white',
        boxShadow: '0 14px 32px rgba(2, 6, 23, 0.35)',
      }}
    >
      <div
        style={{
          marginBottom: 10,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 8,
        }}
      >
        <div style={{ fontWeight: 700, letterSpacing: '0.08em' }}>{name}</div>
        <div
          style={{
            minWidth: 44,
            padding: '2px 8px',
            borderRadius: 999,
            border: '1px solid #475569',
            color: '#cbd5e1',
            fontSize: 10,
            textAlign: 'center',
          }}
        >
          {pinCount}P
        </div>
      </div>

      <div
        style={{
          display: 'grid',
          gap: 10,
          borderTop: `2px solid ${accent}`,
          paddingTop: 10,
        }}
      >
        {topPins.length > 0 && (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`,
              gap: 6,
            }}
          >
            {topPins.map((pin) => {
              const pinId = `${name}-${pin}`
              return <Pin key={pinId} id={pinId} label={pin} />
            })}
          </div>
        )}

        {bottomPins.length > 0 && (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`,
              gap: 6,
            }}
          >
            {bottomPins.map((pin) => {
              const pinId = `${name}-${pin}`
              return <Pin key={pinId} id={pinId} label={pin} />
            })}
          </div>
        )}
      </div>
    </div>
  )
}

export default ComponentBox
