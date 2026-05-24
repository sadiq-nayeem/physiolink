import { Suspense } from 'react'
import { useRoutes } from 'react-router-dom'
import { AuthProvider } from './hooks/useAuth'
import { ThemeProvider } from './hooks/useTheme'
import { router } from './routes'

const LoadingFallback = () => (
  <div style={{ minHeight: '100vh', background: 'var(--color-bg)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
    <div style={{ width: 32, height: 32, borderRadius: '50%', border: '3px solid var(--color-primary-soft)', borderTopColor: 'var(--color-primary)', animation: 'spin 0.8s linear infinite' }} />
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

const App = () => (
  <ThemeProvider>
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  </ThemeProvider>
)

export default App
