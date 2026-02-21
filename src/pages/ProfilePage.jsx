import { useNavigate } from 'react-router-dom'
import { LogOut, User, Mail } from 'lucide-react'
import { useAuth } from '../hooks/useAuth'
import Header from '../components/layout/Header'
import BottomNav from '../components/layout/BottomNav'
import Card from '../components/ui/Card'
import Button from '../components/ui/Button'

const ProfilePage = () => {
  const navigate = useNavigate()
  const { profile, signOut } = useAuth()

  const handleLogout = async () => {
    await signOut()
    navigate('/auth')
  }

  return (
    <div className="min-h-screen bg-background-light pb-24">
      <Header title="Profile" />

      <main className="max-w-mobile mx-auto px-4 pt-6 space-y-6">
        {/* Profile Card */}
        <Card>
          <div className="flex flex-col items-center py-6">
            <div className="w-24 h-24 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-4xl mb-4">
              {profile?.full_name?.charAt(0).toUpperCase() || 'U'}
            </div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">
              {profile?.full_name || 'Therapist'}
            </h2>
            <div className="flex items-center gap-1 text-slate-500 dark:text-slate-400 mt-1">
              <Mail size={16} />
              <span className="text-sm">{profile?.email}</span>
            </div>
          </div>
        </Card>

        {/* App Info */}
        <Card>
          <h3 className="font-semibold text-slate-900 dark:text-white mb-4">About PhysioLink BD</h3>
          <div className="space-y-3 text-sm text-slate-600 dark:text-slate-400">
            <p>
              PhysioLink BD helps physiotherapists in Bangladesh manage patients and share exercise plans via WhatsApp.
            </p>
            <p>
              Patients can view their exercises and track progress without needing to login or install any app.
            </p>
          </div>
        </Card>

        {/* Logout Button */}
        <Button
          variant="danger"
          className="w-full"
          onClick={handleLogout}
        >
          <LogOut size={20} className="mr-2" />
          Sign Out
        </Button>
      </main>

      <BottomNav />
    </div>
  )
}

export default ProfilePage
