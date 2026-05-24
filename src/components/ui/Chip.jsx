const Chip = ({ children, active, onClick, count, className = '' }) => (
  <button
    onClick={onClick}
    className={className}
    style={{
      height: 34, padding: '0 12px', fontSize: 13, fontWeight: 600,
      background: active ? 'var(--color-primary)' : 'var(--color-surface)',
      color: active ? '#fff' : 'var(--color-text)',
      border: `1px solid ${active ? 'var(--color-primary)' : 'var(--color-border)'}`,
      borderRadius: 999,
      display: 'inline-flex', alignItems: 'center', gap: 6,
      whiteSpace: 'nowrap', flexShrink: 0, cursor: 'pointer', outline: 'none',
    }}
  >
    {children}
    {count !== undefined && (
      <span style={{
        fontSize: 11, fontWeight: 700,
        background: active ? 'rgba(255,255,255,.2)' : 'var(--color-surface-muted)',
        color: active ? '#fff' : 'var(--color-text-muted)',
        padding: '1px 5px', borderRadius: 999,
      }}>
        {count}
      </span>
    )}
  </button>
)

export default Chip
