import { useState } from 'react'

const Input = ({ label, icon: Icon, error, className = '', containerClassName = '', ...props }) => {
  const [focused, setFocused] = useState(false)

  return (
    <div className={containerClassName} style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      {label && (
        <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--color-text)', letterSpacing: '-0.01em' }}>
          {label}
        </label>
      )}
      <div style={{
        display: 'flex', alignItems: 'center', gap: 10,
        height: 48, padding: '0 14px',
        background: 'var(--color-surface-muted)',
        border: `1px solid ${focused ? 'var(--color-primary)' : error ? 'var(--color-danger)' : 'transparent'}`,
        borderRadius: 12,
        transition: 'border-color 0.15s',
      }}>
        {Icon && <Icon size={18} style={{ color: 'var(--color-text-muted)', flexShrink: 0 }} />}
        <input
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          className={className}
          style={{
            flex: 1, border: 'none', background: 'transparent', outline: 'none',
            fontSize: 15, color: 'var(--color-text)',
          }}
          {...props}
        />
      </div>
      {error && <p style={{ fontSize: 12, color: 'var(--color-danger)' }}>{error}</p>}
    </div>
  )
}

export default Input
