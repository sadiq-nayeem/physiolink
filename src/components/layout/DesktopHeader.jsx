import { useNavigate } from 'react-router-dom'
import { Bell, ArrowLeft } from 'lucide-react'

const DesktopHeader = ({ title, subtitle, onBack, headerRight }) => {
  const navigate = useNavigate()

  return (
    <header style={{
      position: 'sticky', top: 0, zIndex: 20,
      height: 68, padding: '0 32px',
      display: 'flex', alignItems: 'center', gap: 16,
      background: 'color-mix(in oklab, var(--color-bg) 92%, transparent)',
      backdropFilter: 'saturate(180%) blur(8px)',
      borderBottom: '1px solid var(--color-border)',
    }}>
      {onBack && (
        <button
          onClick={onBack || (() => navigate(-1))}
          style={{
            width: 36, height: 36, borderRadius: 10, border: '1px solid var(--color-border)',
            background: 'var(--color-surface)', color: 'var(--color-text)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', outline: 'none',
          }}
        >
          <ArrowLeft size={17} />
        </button>
      )}

      <div style={{ flex: 1, minWidth: 0 }}>
        {title && (
          <div style={{ fontSize: 19, fontWeight: 700, color: 'var(--color-text)', letterSpacing: '-0.025em', lineHeight: 1.1 }}>
            {title}
          </div>
        )}
        {subtitle && (
          <div style={{ fontSize: 12, color: 'var(--color-text-muted)', marginTop: 2 }}>
            {subtitle}
          </div>
        )}
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        {headerRight}
        <button
          onClick={() => navigate('/profile')}
          aria-label="Notifications"
          style={{
            width: 38, height: 38, borderRadius: 11, border: '1px solid var(--color-border)',
            background: 'var(--color-surface)', color: 'var(--color-text)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer',
            position: 'relative', outline: 'none',
          }}
        >
          <Bell size={17} />
          <span style={{
            position: 'absolute', top: 5, right: 5, width: 14, height: 14,
            background: 'var(--color-danger)', color: '#fff', borderRadius: 999,
            fontSize: 9, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center',
            border: '2px solid var(--color-surface)',
          }}>3</span>
        </button>
      </div>
    </header>
  )
}

export default DesktopHeader
