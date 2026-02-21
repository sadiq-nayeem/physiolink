import { useAuth } from '../hooks/useAuth'
import { Navigate } from 'react-router-dom'

const PublicRoute = ({ children }) => {
  const { user, loading, isConfigured } = useAuth()

  if (loading) {
    return (
      <div className="min-h-screen bg-[#f5f7f8] flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-[#0d7ff2] border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  if (!isConfigured) {
    return <Navigate to="/setup" replace />
  }

  if (user) {
    return <Navigate to="/" replace />
  }

  return children
}

export default PublicRoute
