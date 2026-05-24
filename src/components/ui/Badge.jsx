const VARIANTS = {
  default: { bg: 'var(--color-surface-muted)', color: 'var(--color-text-muted)', border: 'var(--color-border)' },
  primary: { bg: 'var(--color-primary-soft)',  color: 'var(--color-primary)',    border: 'transparent' },
  success: { bg: 'var(--color-primary-soft)',  color: 'var(--color-primary)',    border: 'transparent' },
  warning: { bg: null, color: 'var(--color-warning)', border: 'transparent' },
  danger:  { bg: null, color: 'var(--color-danger)',  border: 'transparent' },
  info:    { bg: null, color: 'var(--color-info)',     border: 'transparent' },
  outline: { bg: 'transparent', color: 'var(--color-text-muted)', border: 'var(--color-border)' },
}

const Badge = ({ children, variant = 'default', size = 'md', dot, className = '', style: extraStyle }) => {
  const v = VARIANTS[variant] || VARIANTS.default
  const sm = size === 'sm'

  const bg = v.bg || `color-mix(in oklab, ${v.color} 14%, var(--color-surface))`

  return (
    <span
      className={className}
      style={{
        display: 'inline-flex', alignItems: 'center', gap: 5,
        height: sm ? 20 : 24,
        padding: sm ? '0 7px' : '0 10px',
        fontSize: sm ? 11 : 12,
        fontWeight: 600,
        background: bg,
        color: v.color,
        border: `1px solid ${v.border}`,
        borderRadius: 999,
        whiteSpace: 'nowrap',
        flexShrink: 0,
        ...extraStyle,
      }}
    >
      {dot && <span style={{ width: 6, height: 6, borderRadius: 999, background: v.color, flexShrink: 0 }} />}
      {children}
    </span>
  )
}

export default Badge
