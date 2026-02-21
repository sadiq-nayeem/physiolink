import { useAuth } from '../hooks/useAuth'
import { Navigate, useLocation } from 'react-router-dom'

const ProtectedRoute = ({ children }) => {
  const { user, loading, isConfigured } = useAuth()
  const location = useLocation()

  if (loading) {
    return (
      <div className="min-h-screen bg-[#f5f7f8] flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-[#0d7ff2] border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  // If not configured and not demo mode, go to setup
  if (!isConfigured && !user) {
    return <Navigate to="/setup" replace />
  }

  if (!user) {
    return <Navigate to="/auth" state={{ from: location }} replace />
  }

  return children
}

export default ProtectedRoute
