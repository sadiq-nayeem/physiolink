import { useLocation, useNavigate } from 'react-router-dom'
import { Home, Users, Activity, ListChecks, User } from 'lucide-react'
import { useTheme } from '../../hooks/useTheme'

const ITEMS = [
  { path: '/',            icon: Home,       label: { en: 'Home',      bn: 'হোম' } },
  { path: '/patients',    icon: Users,      label: { en: 'Patients',  bn: 'রোগী' } },
  { path: '/exercises',   icon: Activity,   label: { en: 'Exercises', bn: 'ব্যায়াম' } },
  { path: '/questions',   icon: ListChecks, label: { en: 'Questions', bn: 'প্রশ্ন' } },
  { path: '/profile',     icon: User,       label: { en: 'Profile',   bn: 'প্রোফাইল' } },
]

const BottomNav = () => {
  const location = useLocation()
  const navigate = useNavigate()
  const { lang } = useTheme()

  return (
    <nav style={{
      position: 'fixed', bottom: 0, left: 0, right: 0,
      height: 68, display: 'flex', alignItems: 'stretch',
      background: 'var(--color-surface)',
      borderTop: '1px solid var(--color-border)',
      zIndex: 50,
      paddingBottom: 'env(safe-area-inset-bottom, 0px)',
    }}>
      {ITEMS.map(item => {
        const Icon = item.icon
        const active = location.pathname === item.path ||
          (item.path !== '/' && location.pathname.startsWith(item.path))
        return (
          <button
            key={item.path}
            onClick={() => navigate(item.path)}
            style={{
              flex: 1, border: 'none', background: 'transparent',
              display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
              gap: 3, cursor: 'pointer',
              color: active ? 'var(--color-primary)' : 'var(--color-text-muted)',
              outline: 'none', padding: '8px 0 4px',
            }}
          >
            <div style={{
              width: 48, height: 26, borderRadius: 999,
              background: active ? 'var(--color-primary-soft)' : 'transparent',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              transition: 'background 0.2s',
            }}>
              <Icon size={19} strokeWidth={active ? 2 : 1.75} />
            </div>
            <span style={{ fontSize: 10, fontWeight: active ? 700 : 500 }}>{item.label[lang]}</span>
          </button>
        )
      })}
    </nav>
  )
}

export default BottomNav
