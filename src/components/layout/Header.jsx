import { Stethoscope, Bell, LogOut } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'

const Header = ({ title, subtitle }) => {
  const navigate = useNavigate()
  const { profile, signOut } = useAuth()

  return (
    <header className="sticky top-0 z-10 bg-white/95 px-4 py-4 border-b border-slate-200">
      <div className="max-w-mobile mx-auto">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate('/')}
              className="p-2 rounded-lg hover:bg-slate-100 text-slate-500 transition-colors"
            >
              <Stethoscope size={24} style={{ color: '#0d7ff2' }} />
            </button>
            <div>
              <h1 className="text-lg font-bold" style={{ color: '#0f172a' }}>PhysioLink BD</h1>
              {subtitle && (
                <p className="text-xs" style={{ color: '#64748b' }}>{subtitle}</p>
              )}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button className="p-2 rounded-lg hover:bg-slate-100 text-slate-500 transition-colors">
              <Bell size={20} />
            </button>
            {profile ? (
              <button
                onClick={() => navigate('/profile')}
                className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold transition-colors"
                style={{ backgroundColor: '#0d7ff2' }}
                title={profile.full_name || 'Profile'}
              >
                {profile.full_name?.charAt(0).toUpperCase() || 'U'}
              </button>
            ) : (
              <button
                onClick={() => navigate('/auth')}
                className="w-10 h-10 rounded-full bg-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-300 transition-colors"
                title="Login"
              >
                <span className="text-sm font-medium">?</span>
              </button>
            )}
          </div>
        </div>
        {title && (
          <div className="mt-4">
            <h2 className="text-2xl font-bold" style={{ color: '#0f172a' }}>
              {title}
            </h2>
          </div>
        )}
      </div>
    </header>
  )
}

export default Header
