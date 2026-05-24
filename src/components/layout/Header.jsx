import { useNavigate } from 'react-router-dom'
import { ArrowLeft, Sun, Moon, Bell } from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'
import { useTheme } from '../../hooks/useTheme'
import Avatar from '../ui/Avatar'

const Header = ({ title, subtitle, onBack }) => {
  const navigate = useNavigate()
  const { profile } = useAuth()
  const { dark, lang, toggleDark, toggleLang } = useTheme()

  const showLogo = !title && !onBack

  return (
    <div style={{
      height: 56, display: 'flex', alignItems: 'center', gap: 8, padding: '0 14px',
      background: 'var(--color-bg)', flexShrink: 0, position: 'sticky', top: 0, zIndex: 20,
    }}>
      {onBack ? (
        <button onClick={onBack || (() => navigate(-1))} style={{
          width: 40, height: 40, borderRadius: 12, border: 'none',
          background: 'transparent', color: 'var(--color-text)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', outline: 'none',
        }}>
          <ArrowLeft size={20} />
        </button>
      ) : showLogo ? (
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, paddingLeft: 4 }}>
          <div style={{
            width: 26, height: 26, borderRadius: 8, background: 'var(--color-primary)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
              <path d="M7 12c0-2.8 2.2-5 5-5s5 2.2 5 5" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" />
              <path d="M17 12c0 2.8-2.2 5-5 5s-5-2.2-5-5" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeDasharray="2 3" />
              <circle cx="12" cy="12" r="1.8" fill="#fff" />
            </svg>
          </div>
          <span style={{ fontSize: 17, fontWeight: 700, color: 'var(--color-text)', letterSpacing: '-0.025em' }}>PhysioLink</span>
        </div>
      ) : (
        <div style={{ paddingLeft: 4 }}>
          <div style={{ fontSize: 17, fontWeight: 600, color: 'var(--color-text)', letterSpacing: '-0.02em' }}>{title}</div>
          {subtitle && <div style={{ fontSize: 11, color: 'var(--color-text-muted)' }}>{subtitle}</div>}
        </div>
      )}

      <div style={{ flex: 1 }} />

      <div style={{ display: 'flex', gap: 2, alignItems: 'center' }}>
        <button onClick={toggleLang} style={{
          height: 32, padding: '0 10px', borderRadius: 10,
          background: 'var(--color-surface-muted)', color: 'var(--color-text)',
          border: 'none', fontFamily: 'inherit', fontSize: 12, fontWeight: 700,
          display: 'flex', alignItems: 'center', gap: 4, cursor: 'pointer', outline: 'none',
        }}>
          <span style={{ opacity: lang === 'en' ? 1 : 0.4 }}>EN</span>
          <span style={{ color: 'var(--color-text-faint)' }}>/</span>
          <span style={{ opacity: lang === 'bn' ? 1 : 0.4 }}>বাং</span>
        </button>

        <button onClick={toggleDark} style={{
          width: 40, height: 40, borderRadius: 12, border: 'none',
          background: 'transparent', color: 'var(--color-text)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', outline: 'none',
        }}>
          {dark ? <Sun size={19} /> : <Moon size={19} />}
        </button>

        <button
          onClick={() => navigate('/profile')}
          style={{
            width: 40, height: 40, borderRadius: 12, border: 'none',
            background: 'transparent', color: 'var(--color-text)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer',
            position: 'relative', outline: 'none',
          }}
        >
          <Bell size={19} />
          <span style={{
            position: 'absolute', top: 6, right: 6, width: 16, height: 16,
            background: 'var(--color-danger)', color: '#fff', borderRadius: 999,
            fontSize: 9, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center',
            border: '2px solid var(--color-bg)',
          }}>3</span>
        </button>

        {profile ? (
          <button onClick={() => navigate('/profile')} style={{ marginLeft: 2, background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}>
            <Avatar name={profile.full_name || profile.email} size={34} />
          </button>
        ) : (
          <button onClick={() => navigate('/auth')} style={{
            width: 34, height: 34, borderRadius: '50%',
            background: 'var(--color-surface-muted)', color: 'var(--color-text-muted)',
            border: 'none', fontSize: 13, fontWeight: 600, cursor: 'pointer',
          }}>?</button>
        )}
      </div>
    </div>
  )
}

export default Header
