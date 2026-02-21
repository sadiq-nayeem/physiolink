import { useLocation, useNavigate } from 'react-router-dom'
import { Home, Users, Dumbbell, LogOut, User } from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'

const BottomNav = () => {
  const location = useLocation()
  const navigate = useNavigate()
  const { signOut } = useAuth()

  const navItems = [
    { path: '/', icon: Home, label: 'Home' },
    { path: '/patients', icon: Users, label: 'Patients' },
    { path: '/exercises', icon: Dumbbell, label: 'Exercises' },
    { path: '/profile', icon: User, label: 'Profile' },
  ]

  const handleLogout = async () => {
    await signOut()
    navigate('/auth')
  }

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 z-50">
      <div className="max-w-mobile mx-auto flex justify-around items-center py-2 pb-safe">
        {navItems.map((item) => {
          const Icon = item.icon
          const isActive = location.pathname === item.path
          const isLogout = item.path === '/profile'

          return (
            <button
              key={item.path}
              onClick={isLogout ? handleLogout : () => navigate(item.path)}
              className={`flex flex-col items-center gap-1 px-4 py-2 rounded-lg transition-colors ${
                isActive
                  ? 'text-primary'
                  : 'text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300'
              }`}
            >
              <Icon size={24} strokeWidth={isActive ? 2.5 : 2} />
              <span className="text-[10px] font-medium">{item.label}</span>
            </button>
          )
        })}
      </div>
    </nav>
  )
}

export default BottomNav
