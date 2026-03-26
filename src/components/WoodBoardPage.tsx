import { useRef, useState } from 'react'

type TerminalRenderMode = 'svg' | 'image'

type PartKind =
  | 'terminal-10p'
  | 'socket-12p'
  | 'socket-8p'
  | 'mccb'
  | 'fuse-holder'
  | 'lamp'
  | 'push-button'
  | 'selector'
  | 'buzzer'

type PlacedPart = {
  id: number
  kind: PartKind
  label: string
  xMm: number
  yMm: number
}

type PaletteItem = {
  title: string
  kind: PartKind
  label: string
}

const SCALE = 2
const BOARD_MM_WIDTH = 400
const BOARD_MM_HEIGHT = 420
const BOARD_PX_WIDTH = BOARD_MM_WIDTH * SCALE
const BOARD_PX_HEIGHT = BOARD_MM_HEIGHT * SCALE
const BOARD_MARGIN = 30
const GRID_MM = 10
const FRAME_WIDTH = BOARD_PX_WIDTH + 180
const FRAME_HEIGHT = BOARD_PX_HEIGHT + 120
const BOARD_OFFSET_X = 40
const BOARD_OFFSET_Y = 30
const DIMENSION_LINE_COLOR = '#0f172a'
const DIMENSION_LABEL_BG = '#0f172a'
const DIMENSION_LABEL_COLOR = '#f8fafc'
const VERTICAL_DIM_SEGMENTS = [50, 95, 130, 95, 50] as const
const VERTICAL_DIM_OFFSET = 60

const REAL_SIZE = {
  TERMINAL: { width: 150, height: 30 },
  EOCR: { width: 60, height: 60 },
  MC: { width: 65, height: 65 },
  RELAY: { width: 45, height: 45 },
  MCCB: { width: 60, height: 60 },
  FUSE: { width: 25, height: 40 },
} as const

const SMALL_PART_SIZE: Record<PartKind, { width: number; height: number }> = {
  'terminal-10p': { width: REAL_SIZE.TERMINAL.width, height: REAL_SIZE.TERMINAL.height },
  'socket-12p': { width: REAL_SIZE.EOCR.width, height: REAL_SIZE.EOCR.height },
  'socket-8p': { width: REAL_SIZE.RELAY.width, height: REAL_SIZE.RELAY.height },
  mccb: { width: REAL_SIZE.MCCB.width, height: REAL_SIZE.MCCB.height },
  'fuse-holder': { width: REAL_SIZE.FUSE.width, height: REAL_SIZE.FUSE.height },
  lamp: { width: 18, height: 18 },
  'push-button': { width: 22, height: 26 },
  selector: { width: 22, height: 26 },
  buzzer: { width: 18, height: 18 },
}

const paletteGroups: { title: string; items: PaletteItem[] }[] = [
  {
    title: '제어반 부품',
    items: [
      { title: '단자대 10P', kind: 'terminal-10p', label: 'TB' },
      { title: '12P 소켓', kind: 'socket-12p', label: '12P' },
      { title: '8P 소켓', kind: 'socket-8p', label: '8P' },
      { title: 'MCCB', kind: 'mccb', label: 'MCCB' },
      { title: '퓨즈홀더', kind: 'fuse-holder', label: 'F' },
    ],
  },
  {
    title: '조작 표시',
    items: [
      { title: '램프', kind: 'lamp', label: 'YL' },
      { title: '푸시버튼', kind: 'push-button', label: 'PB' },
      { title: '셀렉터', kind: 'selector', label: 'SS' },
      { title: '부저', kind: 'buzzer', label: 'BZ' },
    ],
  },
]

function snapMm(value: number) {
  return Math.round(value / GRID_MM) * GRID_MM
}

function getPartSize(kind: PartKind, label: string) {
  if (kind === 'terminal-10p') return REAL_SIZE.TERMINAL
  if (kind === 'socket-12p') {
    if (label.startsWith('MC')) return REAL_SIZE.MC
    if (label === 'EOCR') return REAL_SIZE.EOCR
    return REAL_SIZE.EOCR
  }
  if (kind === 'socket-8p') return REAL_SIZE.RELAY
  return SMALL_PART_SIZE[kind]
}

const ROW_GAP = {
  row1: 6,
  row2: 20,
} as const

function layoutRowTight(items: Array<Pick<PlacedPart, 'kind' | 'label'>>, yMm: number, gapMm: number) {
  const widths = items.map((i) => getPartSize(i.kind, i.label).width)
  const totalWidth = widths.reduce((sum, w) => sum + w, 0) + gapMm * (items.length - 1)
  const centerStart = (BOARD_MM_WIDTH - totalWidth) / 2
  let cursor = Math.max(snapMm(centerStart), BOARD_MARGIN)
  const maxStart = BOARD_MM_WIDTH - BOARD_MARGIN - totalWidth
  if (cursor > maxStart) cursor = snapMm(Math.max(maxStart, BOARD_MARGIN))

  return items.map((item, index) => {
    const placed = {
      ...item,
      xMm: snapMm(cursor),
      yMm: snapMm(yMm),
    }
    cursor += widths[index] + gapMm
    return placed
  })
}

const ROW_Y = {
  topTerminal: 60,
  row1: 120,
  row2: 250,
  bottomTerminal: 340,
} as const
const TOP_TERMINAL_RAISE = 20
const BOTTOM_TERMINAL_DROP = 10

function terminalPair(label: string, yMm: number) {
  const width = REAL_SIZE.TERMINAL.width
  const gap = 4
  const pairWidth = width * 2 + gap
  const rawStart = BOARD_MM_WIDTH / 2 - pairWidth / 2
  const clampedStart = Math.max(BOARD_MARGIN, Math.min(BOARD_MM_WIDTH - BOARD_MARGIN - pairWidth, rawStart))
  const leftX = snapMm(clampedStart)
  const rightX = snapMm(clampedStart + width + gap)
  return [
    { kind: 'terminal-10p' as const, label, xMm: leftX, yMm: snapMm(yMm) },
    { kind: 'terminal-10p' as const, label, xMm: rightX, yMm: snapMm(yMm) },
  ]
}

const aGradePreset: Omit<PlacedPart, 'id'>[] = [
  ...terminalPair('TB5', ROW_Y.topTerminal - TOP_TERMINAL_RAISE),
  ...(() => {
    const row = layoutRowTight(
      [
        { kind: 'fuse-holder', label: 'F' },
        { kind: 'socket-12p', label: 'EOCR' },
        { kind: 'mccb', label: 'MCCB' },
        { kind: 'socket-8p', label: 'X' },
        { kind: 'socket-8p', label: 'FR' },
      ],
      ROW_Y.row1,
      ROW_GAP.row1,
    )
    return row.map((part) => {
      if (part.label === 'X') return { ...part, xMm: snapMm(part.xMm + 8) }
      if (part.label === 'FR') return { ...part, xMm: snapMm(part.xMm + 6) }
      if (part.label === 'F') return { ...part, yMm: snapMm(part.yMm + 6) }
      return part
    })
  })(),
  ...(() => {
    const row = layoutRowTight(
      [
        { kind: 'socket-8p', label: 'T' },
        { kind: 'socket-8p', label: 'FLS' },
        { kind: 'socket-12p', label: 'MC1' },
        { kind: 'socket-12p', label: 'MC2' },
      ],
      ROW_Y.row2,
      ROW_GAP.row2,
    )
    return row.map((part) => {
      if (part.label === 'MC1') return { ...part, xMm: snapMm(part.xMm + 4) }
      if (part.label === 'MC2') return { ...part, xMm: snapMm(part.xMm + 6) }
      return part
    })
  })(),
  ...terminalPair('TB6', ROW_Y.bottomTerminal + BOTTOM_TERMINAL_DROP),
]

function mmToPx(value: number) {
  return value * SCALE
}

function createSvgDragPreview(kind: PartKind, label: string) {
  const size = getPartSize(kind, label)
  const preview = document.createElement('div')
  preview.style.width = `${mmToPx(size.width)}px`
  preview.style.height = `${mmToPx(size.height)}px`
  preview.style.position = 'fixed'
  preview.style.left = '-9999px'
  preview.style.top = '-9999px'
  preview.style.pointerEvents = 'none'
  preview.style.borderRadius = '10px'
  preview.style.overflow = 'hidden'
  preview.style.boxShadow = '0 10px 24px rgba(15,23,42,0.18)'
  preview.innerHTML = `<svg viewBox="0 0 120 80" width="${mmToPx(size.width)}" height="${mmToPx(size.height)}" xmlns="http://www.w3.org/2000/svg">
    <rect x="2" y="2" width="116" height="76" rx="10" fill="#0f172a" stroke="#475569"/>
    <text x="60" y="45" text-anchor="middle" fill="#f8fafc" font-size="16" font-weight="700" font-family="Segoe UI, sans-serif">${label}</text>
  </svg>`
  document.body.appendChild(preview)
  return preview
}

function getDropPositionMm(clientX: number, clientY: number, rect: DOMRect, kind: PartKind) {
  const size = getPartSize(kind, '')
  const xMm = snapMm((clientX - rect.left) / SCALE - size.width / 2)
  const yMm = snapMm((clientY - rect.top) / SCALE - size.height / 2)
  return {
    xMm: Math.max(10, Math.min(xMm, BOARD_MM_WIDTH - size.width - 10)),
    yMm: Math.max(10, Math.min(yMm, BOARD_MM_HEIGHT - size.height - 10)),
  }
}

function TerminalBlockSvg() {
  return (
    <svg viewBox="0 0 230 36" width="100%" height="100%">
      <defs>
        <linearGradient id="tb-base" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor="#2b3441" />
          <stop offset="100%" stopColor="#0f172a" />
        </linearGradient>
        <linearGradient id="tb-metal" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0%" stopColor="#f8fafc" />
          <stop offset="45%" stopColor="#cbd5e1" />
          <stop offset="100%" stopColor="#94a3b8" />
        </linearGradient>
      </defs>
      <rect x="1" y="3" width="228" height="30" rx="5" fill="url(#tb-base)" stroke="#475569" />
      <rect x="6" y="9" width="10" height="18" rx="3" fill="#111827" stroke="#334155" />
      <rect x="214" y="9" width="10" height="18" rx="3" fill="#111827" stroke="#334155" />
      {Array.from({ length: 10 }).map((_, index) => {
        const x = 23 + index * 18.4
        return (
          <g key={`tb-${index}`}>
            <rect x={x} y="7" width="14" height="22" rx="2.5" fill="#1f2937" stroke="#64748b" />
            <circle cx={x + 7} cy="13" r="4.8" fill="url(#tb-metal)" stroke="#94a3b8" />
            <circle cx={x + 7} cy="23" r="4.8" fill="url(#tb-metal)" stroke="#94a3b8" />
          </g>
        )
      })}
    </svg>
  )
}

function TerminalBlockImage() {
  return (
    <img
      src="/terminal-block-10p-reference.png"
      alt="단자대 10P"
      style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: 8 }}
    />
  )
}

function Socket12P({ label }: { label: string }) {
  return (
    <div style={{ width: '100%', height: '100%', borderRadius: 8, background: 'linear-gradient(180deg, #d8dee7 0%, #b0bac8 100%)', border: '1px solid #64748b', position: 'relative', overflow: 'hidden', boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.7)' }}>
      <div style={{ position: 'absolute', top: 3, left: 0, right: 0, textAlign: 'center', fontSize: 9, fontWeight: 800, color: '#0f172a', letterSpacing: '0.04em' }}>12P SOCKET</div>
      <div style={{ position: 'absolute', left: '50%', top: '49%', transform: 'translate(-50%, -50%)', width: 28, height: 28, borderRadius: '50%', background: 'linear-gradient(180deg, #edf2f7 0%, #d9e2ec 100%)', border: '2px solid #64748b', boxShadow: 'inset 0 0 0 2px rgba(255,255,255,0.45)' }} />
      <div style={{ position: 'absolute', left: '50%', top: '49%', transform: 'translate(-50%, -50%)', width: 8, height: 8, borderRadius: '50%', background: '#475569' }} />
      <div style={{ position: 'absolute', top: 12, left: 4, right: 4, display: 'flex', justifyContent: 'space-between' }}>
        {Array.from({ length: 6 }).map((_, index) => (
          <div key={`12pt-${label}-${index}`} style={{ width: 7, height: 7, borderRadius: '50%', background: '#f8fafc', border: '1px solid #64748b', boxShadow: '0 0 0 1.5px rgba(250,204,21,0.24)' }} />
        ))}
      </div>
      <div style={{ position: 'absolute', bottom: 15, left: 4, right: 4, display: 'flex', justifyContent: 'space-between' }}>
        {Array.from({ length: 6 }).map((_, index) => (
          <div key={`12pb-${label}-${index}`} style={{ width: 7, height: 7, borderRadius: '50%', background: '#f8fafc', border: '1px solid #64748b', boxShadow: '0 0 0 1.5px rgba(250,204,21,0.24)' }} />
        ))}
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, bottom: 3, textAlign: 'center', fontSize: 9, fontWeight: 800, color: '#111827', letterSpacing: '0.02em' }}>
        {label}
      </div>
    </div>
  )
}

function Socket8P({ label }: { label: string }) {
  return (
    <div style={{ width: '100%', height: '100%', borderRadius: 8, background: 'linear-gradient(180deg, #d8dee7 0%, #b1bccb 100%)', border: '1px solid #64748b', position: 'relative', overflow: 'hidden', boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.7)' }}>
      <div style={{ position: 'absolute', top: 3, left: 0, right: 0, textAlign: 'center', fontSize: 8, fontWeight: 800, color: '#0f172a', letterSpacing: '0.04em' }}>8P SOCKET</div>
      <div style={{ position: 'absolute', left: '50%', top: '54%', transform: 'translate(-50%, -50%)', width: 12, height: 12, borderRadius: '50%', border: '2px solid #64748b', background: '#dfe7ef' }} />
      <div style={{ position: 'absolute', left: '50%', top: '54%', transform: 'translate(-50%, -50%)', width: 4, height: 4, borderRadius: '50%', background: '#475569' }} />
      <div style={{ position: 'absolute', top: 10, left: 3, right: 3, display: 'flex', justifyContent: 'space-between' }}>
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={`8pt-${label}-${index}`} style={{ width: 5, height: 5, borderRadius: '50%', background: '#f8fafc', border: '1px solid #64748b' }} />
        ))}
      </div>
      <div style={{ position: 'absolute', bottom: 12, left: 3, right: 3, display: 'flex', justifyContent: 'space-between' }}>
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={`8pb-${label}-${index}`} style={{ width: 5, height: 5, borderRadius: '50%', background: '#f8fafc', border: '1px solid #64748b' }} />
        ))}
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, bottom: 2, textAlign: 'center', fontSize: 8, fontWeight: 800, color: '#111827' }}>
        {label}
      </div>
    </div>
  )
}

function FuseHolder() {
  const screwStyle = {
    position: 'absolute' as const,
    width: 9,
    height: 9,
    borderRadius: '50%',
    background: '#f8fafc',
    border: '1px solid #64748b',
    boxShadow: '0 0 0 2px rgba(250,204,21,0.24)',
  }

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        borderRadius: 8,
        background: 'linear-gradient(180deg, #d1d5dc 0%, #a2a9b3 100%)',
        border: '1px solid #4b5563',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      <div style={{ position: 'absolute', top: 3, left: 0, right: 0, textAlign: 'center', fontSize: 9, fontWeight: 800, color: '#111827' }}>
        F
      </div>
      {[
        { left: 6, top: 12 },
        { left: 26, top: 12 },
        { left: 6, bottom: 12 },
        { left: 26, bottom: 12 },
      ].map((pos, idx) => (
        <div key={`fuse-screw-${idx}`} style={{ ...screwStyle, ...pos }} />
      ))}
      <div
        style={{
          position: 'absolute',
          left: 11,
          right: 11,
          top: 12,
          bottom: 12,
          borderRadius: 4,
          background: 'linear-gradient(180deg, rgba(255,255,255,0.9) 0%, rgba(226,232,240,0.6) 100%)',
          border: '1px solid rgba(148,163,184,0.8)',
        }}
      >
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: '24%',
            width: '24%',
            height: '52%',
            transform: 'translateX(-50%)',
            borderRadius: '12px',
            border: '1px solid rgba(15,23,42,0.25)',
            background: 'linear-gradient(180deg, rgba(248,250,252,0.95) 0%, rgba(148,163,184,0.4) 100%)',
          }}
        />
      </div>
    </div>
  )
}

function MCCBVisual() {
  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        borderRadius: 10,
        background: 'linear-gradient(180deg, #303846 0%, #141b26 100%)',
        border: '1px solid #475569',
        position: 'relative',
        overflow: 'hidden',
        boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.06)',
      }}
    >
      <div style={{ position: 'absolute', top: 4, left: 6, right: 6, display: 'flex', justifyContent: 'space-between' }}>
        {Array.from({ length: 3 }).map((_, index) => (
          <div key={`mccb-top-${index}`} style={{ width: 9, height: 9, borderRadius: '50%', background: '#dfe6ee', border: '1px solid #64748b' }} />
        ))}
      </div>
      <div style={{ position: 'absolute', top: 12, left: 7, right: 7, height: 22, borderRadius: 7, background: '#0f172a', border: '1px solid #334155' }} />
      <div style={{ position: 'absolute', top: 15, left: '50%', transform: 'translateX(-50%)', width: 13, height: 18, borderRadius: 4, background: 'linear-gradient(180deg, #dfe7ef 0%, #b8c3d1 100%)', border: '1px solid #64748b' }} />
      <div style={{ position: 'absolute', bottom: 4, left: 6, right: 6, display: 'flex', justifyContent: 'space-between' }}>
        {Array.from({ length: 3 }).map((_, index) => (
          <div key={`mccb-bottom-${index}`} style={{ width: 9, height: 9, borderRadius: '50%', background: '#dfe6ee', border: '1px solid #64748b' }} />
        ))}
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, bottom: 12, textAlign: 'center', fontSize: 8, fontWeight: 800, color: '#e2e8f0', letterSpacing: '0.04em' }}>
        MCCB
      </div>
    </div>
  )
}

function PartVisual({
  kind,
  label,
  terminalRenderMode,
}: {
  kind: PartKind
  label: string
  terminalRenderMode: TerminalRenderMode
}) {
  if (kind === 'terminal-10p') {
    return terminalRenderMode === 'image' ? <TerminalBlockImage /> : <TerminalBlockSvg />
  }
  if (kind === 'socket-12p') return <Socket12P label={label} />
  if (kind === 'socket-8p') return <Socket8P label={label} />
  if (kind === 'fuse-holder') return <FuseHolder />
  if (kind === 'mccb') return <MCCBVisual />

  const isLamp = kind === 'lamp'
  const isButton = kind === 'push-button' || kind === 'selector'
  const isBuzzer = kind === 'buzzer'

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        borderRadius: 8,
        background: 'linear-gradient(180deg, #1e293b 0%, #0f172a 100%)',
        border: '1px solid #475569',
        position: 'relative',
      }}
    >
      <div style={{ position: 'absolute', top: 2, left: 0, right: 0, textAlign: 'center', fontSize: 9, fontWeight: 800, color: '#f8fafc' }}>{label}</div>
      {isLamp && (
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: '55%',
            transform: 'translate(-50%, -50%)',
            width: 12,
            height: 12,
            borderRadius: '50%',
            background: label === 'YL' ? '#facc15' : label === 'GL' ? '#22c55e' : '#ef4444',
          }}
        />
      )}
      {isButton && (
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: '55%',
            transform: 'translate(-50%, -50%)',
            width: 12,
            height: 12,
            borderRadius: '50%',
            background: label === 'PB0' ? '#ef4444' : label === 'PB1' ? '#22c55e' : '#cbd5e1',
            border: '2px solid #f8fafc',
          }}
        />
      )}
      {isBuzzer && (
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: '55%',
            transform: 'translate(-50%, -50%)',
            width: 12,
            height: 12,
            borderRadius: '50%',
            background: '#111827',
            border: '2px solid #e5e7eb',
          }}
        />
      )}
    </div>
  )
}

function LibraryPart({
  item,
  terminalRenderMode,
}: {
  item: PaletteItem
  terminalRenderMode: TerminalRenderMode
}) {
  const size = getPartSize(item.kind, item.label)
  return (
    <button
      type="button"
      draggable
      onDragStart={(event) => {
        event.dataTransfer.setData('text/palette-kind', item.kind)
        event.dataTransfer.setData('text/palette-label', item.label)
        event.dataTransfer.effectAllowed = 'copy'
        const preview = createSvgDragPreview(item.kind, item.label)
        event.dataTransfer.setDragImage(preview, preview.clientWidth / 2, preview.clientHeight / 2)
        requestAnimationFrame(() => preview.remove())
      }}
      style={{
        padding: 12,
        borderRadius: 14,
        border: '1px solid #cbd5e1',
        background: '#ffffff',
        color: '#0f172a',
        fontWeight: 700,
        cursor: 'grab',
        display: 'grid',
        gap: 10,
        justifyItems: 'center',
      }}
    >
      <div style={{ width: Math.min(mmToPx(size.width), 92), height: Math.min(mmToPx(size.height), 58) }}>
        <PartVisual kind={item.kind} label={item.label} terminalRenderMode={terminalRenderMode} />
      </div>
      <div>{item.title}</div>
    </button>
  )
}

type WoodBoardPageProps = {
  onBack: () => void
}

function WoodBoardPage({ onBack }: WoodBoardPageProps) {
  const [isLibraryOpen, setIsLibraryOpen] = useState(false)
  const [isSettingsOpen, setIsSettingsOpen] = useState(false)
  const [placedParts, setPlacedParts] = useState<PlacedPart[]>([])
  const [selectedPartId, setSelectedPartId] = useState<number | null>(null)
  const [terminalRenderMode, setTerminalRenderMode] = useState<TerminalRenderMode>('svg')
  const [presetBackup, setPresetBackup] = useState<PlacedPart[] | null>(null)
  const boardRef = useRef<HTMLDivElement>(null)

  const selectedPart = placedParts.find((part) => part.id === selectedPartId)?.label ?? null

  const applyAPlusSetup = () => {
    setPresetBackup(placedParts)
    setPlacedParts(aGradePreset.map((part, index) => ({ ...part, id: Date.now() + index })))
    setSelectedPartId(null)
  }

  return (
    <main style={{ minHeight: '100vh', background: '#fff', padding: 24, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
      <div style={{ width: '100%', maxWidth: 1100, display: 'flex', justifyContent: 'space-between', marginBottom: 18 }}>
        <button onClick={onBack} style={{ padding: '10px 16px', borderRadius: 12, border: '1px solid #cbd5e1', background: '#fff', fontWeight: 700 }}>돌아가기</button>
        <div style={{ display: 'flex', gap: 10 }}>
          <button onClick={() => setPlacedParts((prev) => prev.slice(0, -1))} style={{ padding: '10px 16px', borderRadius: 12, border: '1px solid #cbd5e1', background: '#fff' }}>취소하기</button>
          <button onClick={() => { applyAPlusSetup(); setIsSettingsOpen(true) }} style={{ padding: '10px 16px', borderRadius: 12, background: '#0f172a', color: '#fff', fontWeight: 700 }}>세팅하기</button>
          <button onClick={() => { setPlacedParts(presetBackup ?? []); setPresetBackup(null); setSelectedPartId(null); setIsSettingsOpen(false) }} style={{ padding: '10px 16px', borderRadius: 12, border: '1px solid #cbd5e1', background: '#fff' }}>세팅 취소</button>
        </div>
      </div>

      <div style={{ position: 'relative', width: FRAME_WIDTH, height: FRAME_HEIGHT }}>
        <svg viewBox={`0 0 ${FRAME_WIDTH} ${FRAME_HEIGHT}`} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}>
          <g stroke="#111827" strokeWidth="2" fill="none">
            <line x1="40" y1={BOARD_MARGIN} x2="40" y2={BOARD_OFFSET_Y + BOARD_PX_HEIGHT} />
          </g>
        </svg>
        <div
          ref={boardRef}
          onDragOver={(event) => {
            event.preventDefault()
            event.dataTransfer.dropEffect = 'copy'
          }}
          onDrop={(event) => {
            event.preventDefault()
            const board = boardRef.current
            if (!board) return
            const moveId = event.dataTransfer.getData('text/move-part-id')
            const paletteKind = event.dataTransfer.getData('text/palette-kind') as PartKind | ''
            const label = event.dataTransfer.getData('text/palette-label')
            const rect = board.getBoundingClientRect()
            if (moveId) {
              setPlacedParts((current) =>
                current.map((part) =>
                  part.id === Number(moveId) ? { ...part, ...getDropPositionMm(event.clientX, event.clientY, rect, part.kind) } : part,
                ),
              )
              return
            }
            if (!paletteKind) return
            setPlacedParts((curr) => [...curr, { id: Date.now(), kind: paletteKind, label, ...getDropPositionMm(event.clientX, event.clientY, rect, paletteKind) }])
          }}
          style={{
            position: 'absolute',
            left: BOARD_OFFSET_X,
            top: BOARD_OFFSET_Y,
            width: BOARD_PX_WIDTH,
            height: BOARD_PX_HEIGHT,
            borderRadius: 6,
            border: '1px solid #d3c7bb',
            background: 'linear-gradient(180deg, #d6b48b 0%, #bc8a5a 100%)',
            overflow: 'hidden',
          }}
        >
          <div style={{ position: 'absolute', inset: 0, backgroundSize: `${mmToPx(GRID_MM)}px ${mmToPx(GRID_MM)}px`, backgroundImage: 'linear-gradient(to right, rgba(15,23,42,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(15,23,42,0.06) 1px, transparent 1px)' }} />
          {placedParts.map((part) => {
            const size = getPartSize(part.kind, part.label)
            return (
              <div
                key={part.id}
                draggable
                onClick={() => setSelectedPartId(part.id)}
                onDragStart={(event) => {
                  event.dataTransfer.setData('text/move-part-id', String(part.id))
                  event.dataTransfer.effectAllowed = 'move'
                  const preview = createSvgDragPreview(part.kind, part.label)
                  event.dataTransfer.setDragImage(preview, preview.clientWidth / 2, preview.clientHeight / 2)
                  requestAnimationFrame(() => preview.remove())
                }}
                style={{
                  position: 'absolute',
                  left: mmToPx(part.xMm),
                  top: mmToPx(part.yMm),
                  width: mmToPx(size.width),
                  height: mmToPx(size.height),
                  cursor: 'grab',
                  borderRadius: 10,
                  boxShadow: selectedPartId === part.id ? '0 0 0 4px rgba(250,204,21,0.22)' : '0 8px 16px rgba(15,23,42,0.18)',
                }}
              >
                <PartVisual kind={part.kind} label={part.label} terminalRenderMode={terminalRenderMode} />
              </div>
            )
          })}
        </div>
        {(() => {
          const segments = []
          let cursor = BOARD_OFFSET_Y
          for (const lengthMm of VERTICAL_DIM_SEGMENTS) {
            const start = cursor
            const end = cursor + mmToPx(lengthMm)
            segments.push({ label: lengthMm, start, end, center: (start + end) / 2 })
            cursor = end
          }
          return (
            <div aria-hidden="true">
              <div style={{ position: 'absolute', left: BOARD_OFFSET_X, top: BOARD_OFFSET_Y - 30, width: BOARD_PX_WIDTH, height: 1, background: DIMENSION_LINE_COLOR }} />
              <div style={{ position: 'absolute', left: BOARD_OFFSET_X, top: BOARD_OFFSET_Y - 10, width: BOARD_PX_WIDTH, height: 1, background: DIMENSION_LINE_COLOR }} />
              <div style={{ position: 'absolute', left: BOARD_OFFSET_X - 2, top: BOARD_OFFSET_Y - 34, width: 4, height: 28, background: DIMENSION_LINE_COLOR }} />
              <div style={{ position: 'absolute', left: BOARD_OFFSET_X + BOARD_PX_WIDTH - 2, top: BOARD_OFFSET_Y - 34, width: 4, height: 28, background: DIMENSION_LINE_COLOR }} />
              <div
                style={{
                  position: 'absolute',
                  left: BOARD_OFFSET_X + BOARD_PX_WIDTH / 2 - 48,
                  top: BOARD_OFFSET_Y - 48,
                  borderRadius: 999,
                  background: DIMENSION_LABEL_BG,
                  color: DIMENSION_LABEL_COLOR,
                  fontSize: 12,
                  fontWeight: 700,
                  padding: '4px 12px',
                  textTransform: 'uppercase',
                  letterSpacing: '0.08em',
                }}
              >
                {BOARD_MM_WIDTH} mm
              </div>
              <div style={{ position: 'absolute', left: BOARD_OFFSET_X + BOARD_PX_WIDTH + 12, top: BOARD_OFFSET_Y, width: 1, height: BOARD_PX_HEIGHT, background: DIMENSION_LINE_COLOR }} />
              <div style={{ position: 'absolute', left: BOARD_OFFSET_X + BOARD_PX_WIDTH + 4, top: BOARD_OFFSET_Y - 2, width: 20, height: 1, background: DIMENSION_LINE_COLOR }} />
              <div style={{ position: 'absolute', left: BOARD_OFFSET_X + BOARD_PX_WIDTH + 4, top: BOARD_OFFSET_Y + BOARD_PX_HEIGHT - 1, width: 20, height: 1, background: DIMENSION_LINE_COLOR }} />
              <div
                style={{
                  position: 'absolute',
                  left: BOARD_OFFSET_X + BOARD_PX_WIDTH + 28,
                  top: BOARD_OFFSET_Y + BOARD_PX_HEIGHT / 2 - 40,
                  borderRadius: 999,
                  background: DIMENSION_LABEL_BG,
                  color: DIMENSION_LABEL_COLOR,
                  fontSize: 12,
                  fontWeight: 700,
                  padding: '4px 12px',
                  writingMode: 'vertical-rl',
                  textOrientation: 'mixed',
                  letterSpacing: '0.08em',
                }}
              >
                {BOARD_MM_HEIGHT} mm
              </div>
              <div style={{ position: 'absolute', left: BOARD_OFFSET_X - VERTICAL_DIM_OFFSET, top: BOARD_OFFSET_Y, width: 1, height: BOARD_PX_HEIGHT, background: DIMENSION_LINE_COLOR }} />
              <div style={{ position: 'absolute', left: BOARD_OFFSET_X - VERTICAL_DIM_OFFSET - 8, top: BOARD_OFFSET_Y - 1, width: 8, height: 1, background: DIMENSION_LINE_COLOR }} />
              <div style={{ position: 'absolute', left: BOARD_OFFSET_X - VERTICAL_DIM_OFFSET - 8, top: BOARD_OFFSET_Y + BOARD_PX_HEIGHT - 1, width: 8, height: 1, background: DIMENSION_LINE_COLOR }} />
              {segments.map((segment, index) => (
                <div key={`vertical-dim-${index}`}>
                  <div style={{ position: 'absolute', left: BOARD_OFFSET_X - VERTICAL_DIM_OFFSET - 2, top: segment.start, width: 14, height: 1, background: DIMENSION_LINE_COLOR }} />
                  <div style={{ position: 'absolute', left: BOARD_OFFSET_X - VERTICAL_DIM_OFFSET - 2, top: segment.end - 1, width: 14, height: 1, background: DIMENSION_LINE_COLOR }} />
                  <div
                    style={{
                      position: 'absolute',
                      left: BOARD_OFFSET_X - VERTICAL_DIM_OFFSET - 48,
                      top: segment.center - 8,
                      fontSize: 12,
                      fontWeight: 700,
                      color: DIMENSION_LINE_COLOR,
                      letterSpacing: '0.08em',
                    }}
                  >
                    {segment.label} mm
                  </div>
                </div>
              ))}
            </div>
          )
        })()}
      </div>

      {isSettingsOpen && (
        <div style={{ position: 'fixed', top: 90, right: 24, width: 360, borderRadius: 20, border: '1px solid #dbe4ee', background: '#fff', boxShadow: '0 24px 60px rgba(15,23,42,0.16)', padding: 18 }}>
          <div style={{ fontSize: 12, textTransform: 'uppercase', color: '#64748b', letterSpacing: '0.12em' }}>Board Settings</div>
          <div style={{ marginTop: 8, fontSize: 22, fontWeight: 800, color: '#0f172a' }}>세팅하기</div>
          <div style={{ marginTop: 10, borderRadius: 18, border: '1px solid #e2e8f0', overflow: 'hidden', boxShadow: '0 6px 20px rgba(15,23,42,0.12)' }}>
            <img
              src="/board-reference-dimensions.png"
              alt="목재판자 배치 참고도"
              style={{ display: 'block', width: '100%', height: 190, objectFit: 'cover' }}
            />
          </div>
          <div style={{ marginTop: 12, color: '#334155', fontSize: 14, lineHeight: 1.7 }}>
            1. 목판 크기 400 × 420mm
            <br />
            2. 배치도는 mm 좌표 기준으로 계획
            <br />
            3. 위/아래 터미널 블록은 고정
          </div>
          <div style={{ marginTop: 14, borderRadius: 14, border: '1px solid #e2e8f0', background: '#f8fafc', padding: 14 }}>
            <div style={{ fontSize: 13, color: '#64748b' }}>배치 수</div>
            <div style={{ marginTop: 6, fontSize: 18, fontWeight: 800, color: '#0f172a' }}>총 {placedParts.length}개</div>
            <div style={{ marginTop: 8, fontSize: 13, color: '#334155' }}>선택된 부품: {selectedPart ?? '없음'}</div>
            <div style={{ marginTop: 8, fontSize: 13, color: '#334155' }}>
              터미널 렌더: {terminalRenderMode === 'svg' ? 'SVG' : '이미지'}
            </div>
          </div>
          <div style={{ marginTop: 12, display: 'flex', gap: 8 }}>
            <button type="button" onClick={() => setTerminalRenderMode('svg')} style={{ flex: 1, padding: '8px 10px', borderRadius: 10, background: terminalRenderMode === 'svg' ? '#fff7ed' : '#fff', border: terminalRenderMode === 'svg' ? '1px solid #f59e0b' : '1px solid #cbd5e1' }}>SVG 터미널</button>
            <button type="button" onClick={() => setTerminalRenderMode('image')} style={{ flex: 1, padding: '8px 10px', borderRadius: 10, background: terminalRenderMode === 'image' ? '#fff7ed' : '#fff', border: terminalRenderMode === 'image' ? '1px solid #f59e0b' : '1px solid #cbd5e1' }}>이미지 터미널</button>
          </div>
        </div>
      )}

      <div style={{ position: 'fixed', left: '50%', bottom: 20, transform: 'translateX(-50%)', width: 'min(1120px, calc(100vw - 32px))' }}>
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 10 }}>
          <button
            type="button"
            onClick={() => setIsLibraryOpen((prev) => !prev)}
            style={{
              minWidth: 220,
              padding: '16px 22px',
              borderRadius: 18,
              border: '1px solid #cbd5e1',
              background: '#fff',
              color: '#0f172a',
              fontWeight: 800,
              fontSize: 16,
            }}
          >
            부품 추가 {isLibraryOpen ? '닫기' : '열기'}
          </button>
        </div>
        {isLibraryOpen && (
          <div style={{ borderRadius: 24, border: '1px solid #dbe4ee', background: '#f8fafc', padding: 18 }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 16 }}>
              {paletteGroups.map((group) => (
                <section key={group.title} style={{ border: '1px solid #e2e8f0', borderRadius: 18, padding: 16 }}>
                  <div style={{ fontSize: 12, textTransform: 'uppercase', letterSpacing: '0.12em', color: '#64748b', marginBottom: 12 }}>{group.title}</div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 10 }}>
                    {group.items.map((item) => (
                      <LibraryPart key={item.title} item={item} terminalRenderMode={terminalRenderMode} />
                    ))}
                  </div>
                </section>
              ))}
            </div>
          </div>
        )}
      </div>
    </main>
  )
}

export default WoodBoardPage
