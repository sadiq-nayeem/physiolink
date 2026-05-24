import { NavLink, useNavigate } from 'react-router-dom'
import { Home, Users, Activity, ListChecks, Calendar, User, Sun, Moon, LogOut, FlaskConical } from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'
import { useTheme } from '../../hooks/useTheme'
import Avatar from '../ui/Avatar'

const NAV = [
  { path: '/',             icon: Home,     label: { en: 'Home',      bn: 'হোম' } },
  { path: '/patients',     icon: Users,    label: { en: 'Patients',  bn: 'রোগী' } },
  { path: '/exercises',    icon: Activity, label: { en: 'Exercises', bn: 'ব্যায়াম' } },
  { path: '/questions',    icon: ListChecks, label: { en: 'Questions', bn: 'প্রশ্ন' } },
  { path: '/appointments', icon: Calendar, label: { en: 'Schedule',  bn: 'সূচি' } },
  { path: '/profile',      icon: User,     label: { en: 'Profile',   bn: 'প্রোফাইল' } },
]

const Sidebar = () => {
  const navigate = useNavigate()
  const { profile, signOut } = useAuth()
  const { dark, lang, toggleDark, toggleLang } = useTheme()

  const name = profile?.full_name || profile?.email || (lang === 'bn' ? 'অতিথি' : 'Guest')

  const handleSignOut = async () => {
    await signOut()
    navigate('/auth')
  }

  return (
    <aside style={{
      position: 'fixed', top: 0, left: 0, bottom: 0, width: 248,
      background: 'var(--color-surface)',
      borderRight: '1px solid var(--color-border)',
      display: 'flex', flexDirection: 'column',
      zIndex: 30,
      padding: '20px 14px 14px',
    }}>
      {/* Brand */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '0 8px 22px' }}>
        <div style={{
          width: 36, height: 36, borderRadius: 11, background: 'var(--color-primary)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          boxShadow: '0 4px 12px color-mix(in oklab, var(--color-primary) 28%, transparent)',
        }}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
            <path d="M7 12c0-2.8 2.2-5 5-5s5 2.2 5 5" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" />
            <path d="M17 12c0 2.8-2.2 5-5 5s-5-2.2-5-5" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeDasharray="2 3" />
            <circle cx="12" cy="12" r="1.8" fill="#fff" />
          </svg>
        </div>
        <div>
          <div style={{ fontSize: 16, fontWeight: 700, color: 'var(--color-text)', letterSpacing: '-0.025em', lineHeight: 1.1 }}>PhysioLink</div>
          <div style={{ fontSize: 10, fontWeight: 600, color: 'var(--color-text-faint)', letterSpacing: '.08em', textTransform: 'uppercase', marginTop: 2 }}>BD · Therapist</div>
        </div>
      </div>

      {/* Nav */}
      <nav style={{ display: 'flex', flexDirection: 'column', gap: 2, flex: 1 }}>
        {NAV.map(item => {
          const Icon = item.icon
          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === '/'}
              style={({ isActive }) => ({
                display: 'flex', alignItems: 'center', gap: 12,
                padding: '10px 12px', borderRadius: 11,
                fontSize: 14, fontWeight: isActive ? 600 : 500,
                color: isActive ? 'var(--color-primary-ink)' : 'var(--color-text-muted)',
                background: isActive ? 'var(--color-primary-soft)' : 'transparent',
                textDecoration: 'none',
                position: 'relative',
                transition: 'background 0.15s, color 0.15s',
              })}
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <span style={{
                      position: 'absolute', left: -14, top: '50%', transform: 'translateY(-50%)',
                      width: 3, height: 22, borderRadius: '0 3px 3px 0', background: 'var(--color-primary)',
                    }} />
                  )}
                  <Icon size={18} strokeWidth={isActive ? 2.2 : 1.85} />
                  <span>{item.label[lang]}</span>
                </>
              )}
            </NavLink>
          )
        })}
      </nav>

      {/* Footer controls */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6, paddingTop: 12, borderTop: '1px solid var(--color-border)' }}>
        <div style={{ display: 'flex', gap: 6 }}>
          <button onClick={toggleLang} style={{
            flex: 1, height: 36, borderRadius: 10,
            background: 'var(--color-surface-muted)', color: 'var(--color-text)',
            border: 'none', fontFamily: 'inherit', fontSize: 12, fontWeight: 700,
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4, cursor: 'pointer', outline: 'none',
          }}>
            <span style={{ opacity: lang === 'en' ? 1 : 0.45 }}>EN</span>
            <span style={{ color: 'var(--color-text-faint)' }}>/</span>
            <span style={{ opacity: lang === 'bn' ? 1 : 0.45 }}>বাং</span>
          </button>
          <button onClick={toggleDark} aria-label="Toggle theme" style={{
            width: 40, height: 36, borderRadius: 10,
            background: 'var(--color-surface-muted)', color: 'var(--color-text)',
            border: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', outline: 'none',
          }}>
            {dark ? <Sun size={16} /> : <Moon size={16} />}
          </button>
        </div>

        <button
          onClick={() => navigate('/profile')}
          style={{
            display: 'flex', alignItems: 'center', gap: 10,
            padding: '8px 8px', borderRadius: 11,
            background: 'transparent', border: 'none', cursor: 'pointer', textAlign: 'left', width: '100%',
            outline: 'none',
          }}
        >
          <Avatar name={name} size={32} />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--color-text)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{name}</div>
            <div style={{ fontSize: 11, color: 'var(--color-text-muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {profile?.email || (lang === 'bn' ? 'ডেমো মোড' : 'Demo mode')}
            </div>
          </div>
          <LogOut size={15} style={{ color: 'var(--color-text-faint)', flexShrink: 0 }} onClick={(e) => { e.stopPropagation(); handleSignOut() }} />
        </button>
      </div>
    </aside>
  )
}

export default Sidebar
