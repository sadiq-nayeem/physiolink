import { useState } from 'react'

const Textarea = ({ label, error, className = '', containerClassName = '', ...props }) => {
  const [focused, setFocused] = useState(false)

  return (
    <div className={containerClassName} style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      {label && (
        <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--color-text)', letterSpacing: '-0.01em' }}>
          {label}
        </label>
      )}
      <textarea
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        className={className}
        style={{
          width: '100%', minHeight: 96,
          padding: 14,
          background: 'var(--color-surface-muted)',
          color: 'var(--color-text)',
          border: `1px solid ${focused ? 'var(--color-primary)' : error ? 'var(--color-danger)' : 'transparent'}`,
          borderRadius: 12,
          resize: 'vertical',
          outline: 'none',
          fontSize: 14,
          lineHeight: 1.5,
          boxSizing: 'border-box',
          fontFamily: 'inherit',
          transition: 'border-color 0.15s',
        }}
        {...props}
      />
      {error && <p style={{ fontSize: 12, color: 'var(--color-danger)' }}>{error}</p>}
    </div>
  )
}

export default Textarea
