import { useState } from 'react'
import { Loader2 } from 'lucide-react'

const SIZES = {
  sm: { height: 36, px: 14, fontSize: 13, gap: 6, iconSize: 14 },
  md: { height: 48, px: 18, fontSize: 15, gap: 8, iconSize: 16 },
  lg: { height: 56, px: 22, fontSize: 16, gap: 10, iconSize: 18 },
  icon: { height: 48, width: 48, px: 0, fontSize: 15, gap: 0, iconSize: 20 },
}

const VARIANTS = {
  primary:   () => ({ background: 'var(--color-primary)',   color: '#fff',                border: 'var(--color-primary)' }),
  secondary: () => ({ background: 'var(--color-primary-soft)', color: 'var(--color-primary)', border: 'transparent' }),
  ghost:     () => ({ background: 'transparent',            color: 'var(--color-text)',    border: 'transparent' }),
  outline:   () => ({ background: 'transparent',            color: 'var(--color-text)',    border: 'var(--color-border-strong)' }),
  danger:    () => ({ background: 'var(--color-danger)',    color: '#fff',                border: 'var(--color-danger)' }),
  whatsapp:  () => ({ background: 'var(--color-whatsapp)', color: '#052E16',             border: 'var(--color-whatsapp)' }),
}

const Button = ({
  children,
  variant = 'primary',
  size = 'md',
  isLoading = false,
  disabled,
  className = '',
  icon: Icon,
  full,
  style: extraStyle,
  ...props
}) => {
  const [pressed, setPressed] = useState(false)
  const s = SIZES[size] || SIZES.md
  const v = (VARIANTS[variant] || VARIANTS.primary)()

  const baseStyle = {
    height: s.height,
    width: size === 'icon' ? s.height : full ? '100%' : 'auto',
    padding: size === 'icon' ? 0 : `0 ${s.px}px`,
    fontSize: s.fontSize,
    fontWeight: 600,
    letterSpacing: '-0.01em',
    borderRadius: 12,
    background: v.background,
    color: v.color,
    border: `1px solid ${v.border}`,
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: s.gap,
    cursor: disabled || isLoading ? 'not-allowed' : 'pointer',
    opacity: disabled ? 0.5 : 1,
    transform: pressed ? 'scale(0.97)' : 'scale(1)',
    transition: 'transform 0.1s ease',
    outline: 'none',
    whiteSpace: 'nowrap',
    ...(full ? { flex: '1 1 0%', minWidth: 0 } : { flexShrink: 0 }),
    ...extraStyle,
  }

  return (
    <button
      disabled={disabled || isLoading}
      onMouseDown={() => setPressed(true)}
      onMouseUp={() => setPressed(false)}
      onMouseLeave={() => setPressed(false)}
      onTouchStart={() => setPressed(true)}
      onTouchEnd={() => setPressed(false)}
      style={baseStyle}
      className={className}
      {...props}
    >
      {isLoading
        ? <><Loader2 size={s.iconSize} style={{ animation: 'spin 0.8s linear infinite' }} />{children}</>
        : <>{Icon && <Icon size={s.iconSize} />}{children}</>
      }
    </button>
  )
}

export default Button
