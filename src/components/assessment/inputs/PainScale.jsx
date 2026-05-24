import { useRef } from 'react'

const PainScale = ({ value = 5, onChange }) => {
  const ref = useRef(null)
  const v = typeof value === 'number' ? value : 5
  const pct = (v / 10) * 100
  const painColor = v <= 3 ? 'var(--color-primary)' : v <= 6 ? 'var(--color-warning)' : 'var(--color-danger)'

  const update = e => {
    if (!ref.current) return
    const r = ref.current.getBoundingClientRect()
    const x = (e.touches ? e.touches[0].clientX : e.clientX) - r.left
    onChange(Math.round(Math.max(0, Math.min(10, (x / r.width) * 10))))
  }

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 4, marginBottom: 14 }}>
        <span style={{ fontSize: 44, fontWeight: 600, color: painColor, letterSpacing: '-0.03em', fontVariantNumeric: 'tabular-nums', lineHeight: 1 }}>{v}</span>
        <span style={{ fontSize: 16, color: 'var(--color-text-muted)', fontWeight: 500 }}>/10</span>
      </div>
      <div
        ref={ref}
        onMouseDown={e => { update(e); const mv = ev => update(ev); const up = () => { document.removeEventListener('mousemove', mv); document.removeEventListener('mouseup', up) }; document.addEventListener('mousemove', mv); document.addEventListener('mouseup', up) }}
        onTouchStart={update}
        onTouchMove={update}
        style={{ position: 'relative', height: 36, cursor: 'pointer', display: 'flex', alignItems: 'center', userSelect: 'none', touchAction: 'none' }}
      >
        <div style={{ width: '100%', height: 10, borderRadius: 999, background: 'linear-gradient(90deg, var(--color-primary), var(--color-warning), var(--color-danger))', opacity: 0.25 }} />
        <div style={{ position: 'absolute', left: 0, top: 13, height: 10, width: `${pct}%`, borderRadius: 999, background: 'linear-gradient(90deg, var(--color-primary), var(--color-warning), var(--color-danger))' }} />
        <div style={{ position: 'absolute', left: `calc(${pct}% - 14px)`, top: 4, width: 28, height: 28, borderRadius: '50%', background: 'var(--color-surface)', border: '3px solid var(--color-primary)', boxShadow: 'var(--shadow-sm)' }} />
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 6, fontSize: 11, color: 'var(--color-text-faint)' }}>
        <span>None</span><span>Moderate</span><span>Severe</span>
      </div>
    </div>
  )
}

export default PainScale
