import { useNavigate } from 'react-router-dom'
import { Plus, Calendar, Users, Activity, FlaskConical } from 'lucide-react'
import { useAuth } from '../hooks/useAuth'
import { usePatients } from '../hooks/usePatients'
import Header from '../components/layout/Header'
import BottomNav from '../components/layout/BottomNav'

const Dashboard = () => {
  const navigate = useNavigate()
  const { profile, isDemo } = useAuth()
  const { patients, loading } = usePatients()

  // Get today's stats
  const today = new Date().toDateString()
  const todaysPatients = patients.filter(p => {
    return new Date(p.created_at).toDateString() === today
  })

  const quickActions = [
    {
      title: 'Add Patient',
      description: 'Register a new patient',
      icon: Plus,
      color: 'bg-primary',
      onClick: () => navigate('/patients/new'),
    },
    {
      title: 'View Patients',
      description: `${patients.length} total patients`,
      icon: Users,
      color: 'bg-emerald-500',
      onClick: () => navigate('/patients'),
    },
    {
      title: 'Exercise Library',
      description: 'Manage exercises',
      icon: Activity,
      color: 'bg-purple-500',
      onClick: () => navigate('/exercises'),
    },
  ]

  return (
    <div className="min-h-screen bg-background-light pb-24">
      <Header
        title={`Good ${new Date().getHours() < 12 ? 'Morning' : new Date().getHours() < 18 ? 'Afternoon' : 'Evening'}, ${profile?.full_name?.split(' ')[0] || 'Doctor'}`}
        subtitle={new Date().toLocaleDateString('en-BD', { weekday: 'long', day: 'numeric', month: 'short' })}
      />

      <main className="max-w-mobile mx-auto px-4 pt-6 space-y-6">
        {/* Demo Mode Banner */}
        {isDemo && (
          <div className="bg-purple-100 border border-purple-200 rounded-xl p-4 flex items-center gap-3">
            <FlaskConical className="text-purple-600" size={20} />
            <div>
              <p className="text-sm font-semibold text-purple-800">Demo Mode</p>
              <p className="text-xs text-purple-600">Data is local and temporary</p>
            </div>
          </div>
        )}

        {/* Stats Cards */}
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-primary text-white rounded-xl p-4 shadow-lg shadow-primary/20">
            <div className="flex items-center justify-between mb-2">
              <Users size={20} className="text-white/80" />
              <span className="text-xs bg-white/20 px-2 py-0.5 rounded-full">Total</span>
            </div>
            <p className="text-3xl font-bold">{loading ? '-' : patients.length}</p>
            <p className="text-sm text-white/90">Patients</p>
          </div>

          <div className="bg-white dark:bg-slate-900 rounded-xl p-4 border border-slate-200 dark:border-slate-800 shadow-sm">
            <div className="flex items-center justify-between mb-2">
              <Calendar size={20} className="text-emerald-500" />
              <span className="text-xs bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 px-2 py-0.5 rounded-full">Today</span>
            </div>
            <p className="text-3xl font-bold text-slate-900 dark:text-white">{todaysPatients.length}</p>
            <p className="text-sm text-slate-500 dark:text-slate-400">New Patients</p>
          </div>
        </div>

        {/* Quick Actions */}
        <section>
          <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-3">Quick Actions</h3>
          <div className="space-y-3">
            {quickActions.map((action) => {
              const Icon = action.icon
              return (
                <button
                  key={action.title}
                  onClick={action.onClick}
                  className="w-full flex items-center gap-4 p-4 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm hover:border-primary/50 hover:shadow-md transition-all text-left"
                >
                  <div className={`p-3 rounded-lg ${action.color} text-white`}>
                    <Icon size={24} />
                  </div>
                  <div className="flex-1">
                    <h4 className="font-semibold text-slate-900 dark:text-white">{action.title}</h4>
                    <p className="text-sm text-slate-500 dark:text-slate-400">{action.description}</p>
                  </div>
                </button>
              )
            })}
          </div>
        </section>

        {/* Recent Patients */}
        {patients.length > 0 && (
          <section>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">Recent Patients</h3>
              <button
                onClick={() => navigate('/patients')}
                className="text-sm font-medium text-primary hover:underline"
              >
                View All
              </button>
            </div>
            <div className="space-y-3">
              {patients.slice(0, 3).map((patient) => (
                <button
                  key={patient.id}
                  onClick={() => navigate(`/patients/${patient.id}`)}
                  className="w-full flex items-center gap-4 p-4 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm hover:border-primary/50 transition-all text-left"
                >
                  <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold">
                    {patient.name.charAt(0).toUpperCase()}
                  </div>
                  <div className="flex-1">
                    <h4 className="font-semibold text-slate-900 dark:text-white">{patient.name}</h4>
                    <p className="text-sm text-slate-500 dark:text-slate-400">{patient.phone}</p>
                  </div>
                </button>
              ))}
            </div>
          </section>
        )}
      </main>

      <BottomNav />
    </div>
  )
}

export default Dashboard
