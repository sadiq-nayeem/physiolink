import { useState } from 'react'

const PADDINGS = { none: 0, sm: 12, md: 16, lg: 20 }

const Card = ({ children, className = '', padding = 'md', onClick, style: extraStyle, ...props }) => {
  const [pressed, setPressed] = useState(false)
  const pad = PADDINGS[padding] ?? 16

  const baseStyle = {
    background: 'var(--color-surface)',
    border: '1px solid var(--color-border)',
    borderRadius: 16,
    padding: pad,
    cursor: onClick ? 'pointer' : 'default',
    transform: onClick && pressed ? 'scale(0.985)' : 'scale(1)',
    transition: 'transform 0.12s ease, box-shadow 0.12s ease',
    textAlign: 'left',
    display: 'block',
    width: '100%',
    outline: 'none',
    ...extraStyle,
  }

  if (onClick) {
    return (
      <button
        onClick={onClick}
        onMouseDown={() => setPressed(true)}
        onMouseUp={() => setPressed(false)}
        onMouseLeave={() => setPressed(false)}
        onTouchStart={() => setPressed(true)}
        onTouchEnd={() => setPressed(false)}
        style={baseStyle}
        className={className}
        {...props}
      >
        {children}
      </button>
    )
  }

  return (
    <div style={baseStyle} className={className} {...props}>
      {children}
    </div>
  )
}

export default Card
