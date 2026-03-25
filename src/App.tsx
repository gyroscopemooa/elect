import { useState } from 'react'
import ControlPanel from './components/ControlPanel'
import WoodBoardPage from './components/WoodBoardPage'

function App() {
  const [page, setPage] = useState<'simulator' | 'board'>('simulator')

  if (page === 'board') {
    return <WoodBoardPage onBack={() => setPage('simulator')} />
  }

  return (
    <>
      <div
        style={{
          position: 'fixed',
          top: 18,
          right: 18,
          zIndex: 50,
        }}
      >
        <button
          type="button"
          onClick={() => setPage('board')}
          style={{
            padding: '12px 16px',
            borderRadius: 14,
            border: '1px solid #475569',
            background: '#ffffff',
            color: '#0f172a',
            fontWeight: 800,
            cursor: 'pointer',
            boxShadow: '0 12px 30px rgba(15, 23, 42, 0.22)',
          }}
        >
          새 작업판 열기
        </button>
      </div>

      <ControlPanel />
    </>
  )
}

export default App
