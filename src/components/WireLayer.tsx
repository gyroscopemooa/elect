import { useEffect, useState } from 'react'
import { useCircuitStore, type Connection } from '../store/useCircuitStore'

type Line = Connection & {
  x1: number
  y1: number
  x2: number
  y2: number
}

function WireLayer() {
  const { connections } = useCircuitStore()
  const [lines, setLines] = useState<Line[]>([])

  useEffect(() => {
    const updateWires = () => {
      const newLines: Line[] = []

      connections.forEach((connection) => {
        const fromEl = document.querySelector(
          `[data-pin-id='${connection.from}']`,
        ) as HTMLElement | null
        const toEl = document.querySelector(
          `[data-pin-id='${connection.to}']`,
        ) as HTMLElement | null

        if (!fromEl || !toEl) {
          return
        }

        const r1 = fromEl.getBoundingClientRect()
        const r2 = toEl.getBoundingClientRect()

        newLines.push({
          ...connection,
          x1: r1.left + r1.width / 2,
          y1: r1.top + r1.height / 2,
          x2: r2.left + r2.width / 2,
          y2: r2.top + r2.height / 2,
        })
      })

      setLines(newLines)
    }

    updateWires()
    window.addEventListener('resize', updateWires)
    window.addEventListener('scroll', updateWires)

    return () => {
      window.removeEventListener('resize', updateWires)
      window.removeEventListener('scroll', updateWires)
    }
  }, [connections])

  return (
    <svg
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
      }}
    >
      {lines.map((line, index) => (
        <line
          key={`${line.from}-${line.to}-${index}`}
          {...line}
          stroke={line.color}
          strokeWidth={line.gauge}
          strokeLinecap="round"
        />
      ))}
    </svg>
  )
}

export default WireLayer
