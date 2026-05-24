const Progress = ({ value = 0, max = 100, height = 6, color, className = '' }) => {
  const pct = Math.max(0, Math.min(100, (value / max) * 100))
  return (
    <div className={className} style={{ height, background: 'var(--color-surface-muted)', borderRadius: 999, overflow: 'hidden' }}>
      <div style={{
        width: `${pct}%`, height: '100%',
        background: color || 'var(--color-primary)',
        borderRadius: 999,
        transition: 'width 0.5s cubic-bezier(.2,.8,.2,1)',
      }} />
    </div>
  )
}

export default Progress
