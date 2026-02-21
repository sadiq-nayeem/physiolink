import { Suspense } from 'react'
import { useRoutes } from 'react-router-dom'
import { AuthProvider } from './hooks/useAuth'
import { router } from './routes'

const LoadingFallback = () => (
  <div className="min-h-screen bg-background-light flex items-center justify-center">
    <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
  </div>
)

const AppContent = () => {
  const routes = useRoutes(router)

  return (
    <Suspense fallback={<LoadingFallback />}>
      {routes}
    </Suspense>
  )
}

const App = () => {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  )
}

export default App
