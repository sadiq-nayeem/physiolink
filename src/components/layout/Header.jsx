import { Stethoscope, Bell } from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'

const Header = ({ title, subtitle }) => {
  const { profile, signOut } = useAuth()

  return (
    <header className="sticky top-0 z-10 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md px-4 py-4 border-b border-slate-200 dark:border-slate-800">
      <div className="max-w-mobile mx-auto">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-primary/10 rounded-lg text-primary">
              <Stethoscope size={24} />
            </div>
            <div>
              <h1 className="text-lg font-bold text-slate-900 dark:text-white">PhysioLink BD</h1>
              {subtitle && (
                <p className="text-xs text-slate-500 dark:text-slate-400">{subtitle}</p>
              )}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 transition-colors">
              <Bell size={20} />
            </button>
            {profile && (
              <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold">
                {profile.full_name?.charAt(0).toUpperCase() || 'U'}
              </div>
            )}
          </div>
        </div>
        {title && (
          <div className="mt-4">
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
              {title}
            </h2>
          </div>
        )}
      </div>
    </header>
  )
}

export default Header
