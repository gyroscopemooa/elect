import type { Connection } from '../store/useCircuitStore'

export const REQUIRED_CONNECTIONS = [
  ['TB5-1', 'MCCB-1'],
  ['MCCB-2', 'EOCR-1'],
  ['EOCR-2', 'MC1-1'],
] as const

const hasConnection = (connections: Connection[], a: string, b: string) =>
  connections.some(
    (connection) =>
      (connection.from === a && connection.to === b) ||
      (connection.from === b && connection.to === a),
  )

const toConnectionKey = (a: string, b: string) => [a, b].sort().join('::')

export function simulate(connections: Connection[]) {
  const step1 = hasConnection(connections, 'TB5-1', 'MCCB-1')
  const step2 = hasConnection(connections, 'MCCB-2', 'EOCR-1')
  const step3 = hasConnection(connections, 'EOCR-2', 'MC1-1')

  if (step1 && step2 && step3) {
    return {
      MC1: true,
    }
  }

  return {
    MC1: false,
  }
}

export function checkAnswer(connections: Connection[]) {
  const matched = REQUIRED_CONNECTIONS.filter(([from, to]) =>
    hasConnection(connections, from, to),
  )

  const missing = REQUIRED_CONNECTIONS.filter(
    ([from, to]) => !hasConnection(connections, from, to),
  )

  const requiredKeys = new Set(
    REQUIRED_CONNECTIONS.map(([from, to]) => toConnectionKey(from, to)),
  )

  const extra = connections.filter(
    (connection) => !requiredKeys.has(toConnectionKey(connection.from, connection.to)),
  )

  return {
    total: REQUIRED_CONNECTIONS.length,
    matched,
    missing,
    extra,
    score: matched.length,
    penalty: extra.length,
    isCorrect: missing.length === 0 && extra.length === 0,
  }
}
