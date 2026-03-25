import { useCircuitStore } from '../store/useCircuitStore'

type PinProps = {
  id: string
  label?: string
}

function Pin({ id, label }: PinProps) {
  const { selectPin, selectedPin } = useCircuitStore()
  const isSelected = selectedPin === id

  return (
    <div className="flex flex-col items-center gap-1">
      <button
        type="button"
        onClick={() => selectPin(id)}
        style={{
          width: 16,
          height: 16,
          borderRadius: '50%',
          background: isSelected ? '#facc15' : '#e2e8f0',
          border: isSelected ? '2px solid #fde68a' : '1px solid #64748b',
          cursor: 'pointer',
          boxShadow: isSelected ? '0 0 0 4px rgba(250, 204, 21, 0.18)' : 'none',
        }}
        title={id}
        data-pin-id={id}
      />
      <span className="text-[10px] text-slate-300">{label ?? id.split('-')[1]}</span>
    </div>
  )
}

export default Pin
