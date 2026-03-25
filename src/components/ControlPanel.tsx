import ComponentBox from './ComponentBox'
import WireLayer from './WireLayer'
import { useCircuitStore } from '../store/useCircuitStore'
import { checkAnswer, REQUIRED_CONNECTIONS, simulate } from '../logic/simulate'

const wireColors = [
  { label: 'Yellow', value: '#facc15' },
  { label: 'Red', value: '#ef4444' },
  { label: 'Blue', value: '#38bdf8' },
  { label: 'Green', value: '#22c55e' },
  { label: 'White', value: '#e5e7eb' },
]

const wireGauges = [
  { label: '1.5SQ', value: 2 },
  { label: '2.5SQ', value: 3 },
  { label: '4.0SQ', value: 4 },
]

const componentPins = {
  TB5: { topPins: ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10'], bottomPins: ['11', '12', '13', '14', '15', '16', '17', '18', '19', '20'] },
  F: { topPins: ['1', '2'], bottomPins: ['3', '4'] },
  EOCR: { topPins: ['1', '2', '3', '4', '5', '6'], bottomPins: ['7', '8', '9', '10', '11', '12'] },
  MCCB: { topPins: ['1', '2', '3'], bottomPins: ['4', '5', '6'] },
  X: { topPins: ['6', '5', '4', '3'], bottomPins: ['7', '8', '1', '2'] },
  FR: { topPins: ['6', '5', '4', '3'], bottomPins: ['7', '8', '1', '2'] },
  T: { topPins: ['6', '5', '4', '3'], bottomPins: ['7', '8', '1', '2'] },
  FLS: { topPins: ['6', '5', '4', '3'], bottomPins: ['7', '8', '1', '2'] },
  MC1: { topPins: ['1', '2', '3', '4', '5', '6'], bottomPins: ['7', '8', '9', '10', '11', '12'] },
  MC2: { topPins: ['1', '2', '3', '4', '5', '6'], bottomPins: ['7', '8', '9', '10', '11', '12'] },
  TB6: { topPins: ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10'], bottomPins: ['11', '12', '13', '14', '15', '16', '17', '18', '19', '20'] },
} as const

function ControlPanel() {
  const {
    connections,
    selectedPin,
    wireColor,
    wireGauge,
    setWireColor,
    setWireGauge,
    resetBoard,
    removeLastConnection,
  } = useCircuitStore()

  const answer = checkAnswer(connections)

  const handleTest = () => {
    const result = simulate(connections)
    alert(result.MC1 ? 'MC1 작동됨' : '작동 안됨')
  }

  return (
    <main
      style={{
        minHeight: '100vh',
        padding: 20,
        background:
          'radial-gradient(circle at top, rgba(250, 204, 21, 0.08), transparent 26%), linear-gradient(180deg, #020617 0%, #0f172a 100%)',
      }}
    >
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '320px minmax(0, 1fr) 300px',
          gap: 18,
          alignItems: 'start',
        }}
      >
        <aside
          style={{
            background: 'rgba(15, 23, 42, 0.86)',
            border: '1px solid #1e293b',
            borderRadius: 24,
            padding: 18,
            color: 'white',
            boxShadow: '0 18px 40px rgba(2, 6, 23, 0.4)',
            position: 'sticky',
            top: 20,
          }}
        >
          <div style={{ color: '#facc15', fontSize: 12, letterSpacing: '0.22em', textTransform: 'uppercase' }}>
            Public Question 1
          </div>
          <h1 style={{ margin: '8px 0 0', fontSize: 24 }}>전기기능사 실기 시뮬레이터</h1>
          <p style={{ color: '#94a3b8', fontSize: 14, lineHeight: 1.6 }}>
            공개문제 1번 참고 이미지를 보면서 제어반 배선을 연습하고, 필수 연결과 불필요한 배선을 같이 점검합니다.
          </p>

          <div
            style={{
              marginTop: 16,
              overflow: 'hidden',
              border: '1px solid #334155',
              borderRadius: 18,
              background: '#020617',
            }}
          >
            <img
              src="/reference-board-q1.png"
              alt="공개문제 1번 참고 이미지"
              style={{ display: 'block', width: '100%', height: 'auto' }}
            />
          </div>

          <div
            style={{
              marginTop: 14,
              border: '1px solid #334155',
              borderRadius: 18,
              padding: 14,
              background: 'rgba(2, 6, 23, 0.5)',
            }}
          >
            <div style={{ fontWeight: 700, marginBottom: 10 }}>작업 가이드</div>
            <div style={{ color: '#cbd5e1', fontSize: 14, lineHeight: 1.75 }}>
              {REQUIRED_CONNECTIONS.map(([from, to], index) => {
                const isDone = answer.matched.some(
                  ([matchedFrom, matchedTo]) =>
                    matchedFrom === from && matchedTo === to,
                )

                return (
                  <div key={`${from}-${to}`} style={{ color: isDone ? '#22c55e' : '#cbd5e1' }}>
                    {index + 1}. {from} ↔ {to} {isDone ? '완료' : '대기'}
                  </div>
                )
              })}
            </div>
          </div>

          <div
            style={{
              marginTop: 14,
              border: '1px solid #334155',
              borderRadius: 18,
              padding: 14,
              background: 'rgba(2, 6, 23, 0.5)',
            }}
          >
            <div style={{ fontWeight: 700, marginBottom: 10 }}>배선 옵션</div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {wireColors.map((item) => (
                <button
                  key={item.value}
                  type="button"
                  onClick={() => setWireColor(item.value)}
                  style={{
                    width: 28,
                    height: 28,
                    borderRadius: '50%',
                    border: wireColor === item.value ? '2px solid #fff' : '1px solid #475569',
                    background: item.value,
                    cursor: 'pointer',
                  }}
                  title={item.label}
                />
              ))}
            </div>
            <div style={{ display: 'flex', gap: 8, marginTop: 12, flexWrap: 'wrap' }}>
              {wireGauges.map((item) => (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => setWireGauge(item.value)}
                  style={{
                    padding: '8px 10px',
                    borderRadius: 10,
                    border: wireGauge === item.value ? '1px solid #facc15' : '1px solid #334155',
                    background: wireGauge === item.value ? 'rgba(250, 204, 21, 0.12)' : '#111827',
                    color: '#e5e7eb',
                    cursor: 'pointer',
                    fontSize: 12,
                    fontWeight: 700,
                  }}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        </aside>

        <section
          style={{
            position: 'relative',
            border: '1px solid #1e293b',
            borderRadius: 30,
            padding: 22,
            background:
              'linear-gradient(180deg, rgba(15, 23, 42, 0.96) 0%, rgba(15, 23, 42, 0.9) 100%)',
            boxShadow: '0 24px 60px rgba(2, 6, 23, 0.45)',
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: 18,
              gap: 16,
              color: 'white',
            }}
          >
            <div>
              <div style={{ color: '#facc15', fontSize: 12, letterSpacing: '0.24em', textTransform: 'uppercase' }}>
                Practice Board
              </div>
              <div style={{ marginTop: 6, fontSize: 22, fontWeight: 700 }}>제어반 작업판</div>
            </div>

            <div style={{ display: 'flex', gap: 10 }}>
              <button
                type="button"
                onClick={removeLastConnection}
                style={{
                  padding: '12px 18px',
                  background: '#1e293b',
                  color: '#e2e8f0',
                  fontWeight: 700,
                  borderRadius: 14,
                  border: '1px solid #475569',
                  cursor: 'pointer',
                }}
              >
                마지막 선 취소
              </button>
              <button
                onClick={handleTest}
                style={{
                  padding: '12px 18px',
                  background: '#facc15',
                  color: '#111827',
                  fontWeight: 800,
                  borderRadius: 14,
                  border: 'none',
                  cursor: 'pointer',
                }}
              >
                동작 테스트
              </button>
            </div>
          </div>

          <div style={{ display: 'grid', gap: 18, position: 'relative', zIndex: 1 }}>
            <ComponentBox name="TB5" variant="terminal" accent="#38bdf8" {...componentPins.TB5} />

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '0.5fr 1fr 0.8fr 0.9fr',
                gap: 16,
                alignItems: 'start',
                justifyItems: 'center',
              }}
            >
              <ComponentBox name="F" accent="#38bdf8" {...componentPins.F} />
              <ComponentBox name="EOCR" accent="#facc15" {...componentPins.EOCR} />
              <ComponentBox name="MCCB" accent="#fb7185" {...componentPins.MCCB} />
              <div style={{ display: 'grid', gap: 16, width: '100%', justifyItems: 'center' }}>
                <ComponentBox name="X" accent="#a78bfa" {...componentPins.X} />
                <ComponentBox name="FR" accent="#34d399" {...componentPins.FR} />
              </div>
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
                gap: 16,
                alignItems: 'start',
                justifyItems: 'center',
              }}
            >
              <ComponentBox name="T" accent="#f59e0b" {...componentPins.T} />
              <ComponentBox name="FLS" accent="#22c55e" {...componentPins.FLS} />
              <ComponentBox name="MC1" accent="#facc15" {...componentPins.MC1} />
              <ComponentBox name="MC2" accent="#facc15" {...componentPins.MC2} />
            </div>

            <ComponentBox name="TB6" variant="terminal" accent="#38bdf8" {...componentPins.TB6} />
          </div>

          <WireLayer />
        </section>

        <aside
          style={{
            background: 'rgba(15, 23, 42, 0.86)',
            border: '1px solid #1e293b',
            borderRadius: 24,
            padding: 18,
            color: 'white',
            boxShadow: '0 18px 40px rgba(2, 6, 23, 0.4)',
            position: 'sticky',
            top: 20,
          }}
        >
          <div style={{ color: '#facc15', fontSize: 12, letterSpacing: '0.22em', textTransform: 'uppercase' }}>
            Status
          </div>
          <h2 style={{ marginTop: 8, fontSize: 22 }}>배선 상태</h2>

          <div
            style={{
              marginTop: 16,
              border: '1px solid #334155',
              borderRadius: 18,
              padding: 14,
              background: 'rgba(2, 6, 23, 0.5)',
            }}
          >
            <div style={{ color: '#94a3b8', fontSize: 13 }}>선택된 핀</div>
            <div style={{ marginTop: 6, fontSize: 18, fontWeight: 700, color: selectedPin ? '#facc15' : '#e2e8f0' }}>
              {selectedPin ?? '없음'}
            </div>
          </div>

          <div
            style={{
              marginTop: 14,
              border: '1px solid #334155',
              borderRadius: 18,
              padding: 14,
              background: 'rgba(2, 6, 23, 0.5)',
            }}
          >
            <div style={{ color: '#94a3b8', fontSize: 13, marginBottom: 10 }}>연결된 배선</div>
            <div style={{ display: 'grid', gap: 8, maxHeight: 320, overflow: 'auto' }}>
              {connections.length === 0 ? (
                <div
                  style={{
                    border: '1px dashed #334155',
                    borderRadius: 14,
                    padding: 12,
                    color: '#64748b',
                    fontSize: 14,
                  }}
                >
                  아직 연결된 배선이 없습니다.
                </div>
              ) : (
                connections.map((connection, index) => (
                  <div
                    key={`${connection.from}-${connection.to}-${index}`}
                    style={{
                      border: '1px solid #334155',
                      borderRadius: 14,
                      padding: '10px 12px',
                      color: '#e2e8f0',
                      background: 'rgba(15, 23, 42, 0.8)',
                      fontSize: 13,
                      display: 'grid',
                      gap: 6,
                    }}
                  >
                    <div>{connection.from} → {connection.to}</div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#94a3b8', fontSize: 12 }}>
                      <span
                        style={{
                          width: 18,
                          height: 4,
                          borderRadius: 999,
                          background: connection.color,
                          display: 'inline-block',
                        }}
                      />
                      {connection.gauge.toFixed(1)}px
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <div
            style={{
              marginTop: 14,
              border: '1px solid #334155',
              borderRadius: 18,
              padding: 14,
              background: 'rgba(2, 6, 23, 0.5)',
            }}
          >
            <div style={{ color: '#94a3b8', fontSize: 13 }}>정답 체크</div>
            <div style={{ marginTop: 6, fontSize: 18, fontWeight: 700, color: answer.isCorrect ? '#22c55e' : '#facc15' }}>
              {answer.score} / {answer.total}
            </div>
            <div style={{ marginTop: 8, color: answer.isCorrect ? '#22c55e' : '#cbd5e1', fontSize: 13 }}>
              {answer.isCorrect ? '필수 연결만 정확히 완성했습니다.' : '누락 또는 불필요한 배선이 있습니다.'}
            </div>

            {answer.missing.length > 0 && (
              <div style={{ marginTop: 10, display: 'grid', gap: 6 }}>
                {answer.missing.map(([from, to]) => (
                  <div key={`${from}-${to}`} style={{ color: '#fca5a5', fontSize: 12 }}>
                    미완성: {from} ↔ {to}
                  </div>
                ))}
              </div>
            )}

            {answer.extra.length > 0 && (
              <div style={{ marginTop: 10, display: 'grid', gap: 6 }}>
                {answer.extra.map((connection, index) => (
                  <div key={`${connection.from}-${connection.to}-${index}`} style={{ color: '#fbbf24', fontSize: 12 }}>
                    추가 배선: {connection.from} ↔ {connection.to}
                  </div>
                ))}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={resetBoard}
            style={{
              marginTop: 14,
              width: '100%',
              padding: '12px 16px',
              borderRadius: 14,
              border: '1px solid #475569',
              background: '#0f172a',
              color: '#e2e8f0',
              cursor: 'pointer',
              fontWeight: 700,
            }}
          >
            배선 초기화
          </button>
        </aside>
      </div>
    </main>
  )
}

export default ControlPanel
