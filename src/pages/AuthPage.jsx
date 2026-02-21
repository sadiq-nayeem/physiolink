import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Stethoscope, FlaskConical } from 'lucide-react'
import { useAuth } from '../hooks/useAuth'
import Button from '../components/ui/Button'
import Input from '../components/ui/Input'
import Card from '../components/ui/Card'

const AuthPage = () => {
  const navigate = useNavigate()
  const { signIn, signUp } = useAuth()
  const [isLogin, setIsLogin] = useState(true)
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    fullName: '',
  })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleChange = (e) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }))
  }

  const handleDemoLogin = () => {
    // Set demo user in localStorage
    localStorage.setItem('demoUser', JSON.stringify({
      id: 'demo-user',
      email: 'demo@physiolink.bd',
      full_name: 'Dr. Rahman (Demo)'
    }))
    navigate('/')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      if (isLogin) {
        const { error } = await signIn(formData.email, formData.password)
        if (error) {
          setError(error)
        } else {
          navigate('/')
        }
      } else {
        if (!formData.fullName.trim()) {
          setError('Please enter your name')
          setLoading(false)
          return
        }
        const { error } = await signUp(formData.email, formData.password, formData.fullName)
        if (error) {
          setError(error)
        } else {
          navigate('/')
        }
      }
    } catch (err) {
      setError('An unexpected error occurred')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-8" style={{ backgroundColor: '#f5f7f8' }}>
      <div className="w-full max-w-[400px]">
        {/* Logo */}
        <div className="flex flex-col items-center mb-8">
          <div className="p-4 rounded-2xl text-white mb-4" style={{ backgroundColor: '#0d7ff2' }}>
            <Stethoscope size={48} />
          </div>
          <h1 className="text-2xl font-bold" style={{ color: '#0f172a' }}>PhysioLink BD</h1>
          <p className="text-sm mt-1" style={{ color: '#64748b' }}>
            {isLogin ? 'Welcome back!' : 'Create your account'}
          </p>
        </div>

        <Card>
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            {!isLogin && (
              <Input
                label="Full Name"
                name="fullName"
                value={formData.fullName}
                onChange={handleChange}
                placeholder="e.g. Dr. Rahman"
                required
              />
            )}

            <Input
              label="Email"
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="your@email.com"
              required
            />

            <Input
              label="Password"
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="••••••••"
              required
              minLength={6}
            />

            {error && (
              <div className="p-3 bg-red-50 text-red-600 text-sm rounded-lg">
                {error}
              </div>
            )}

            <Button
              type="submit"
              className="w-full mt-2"
              isLoading={loading}
            >
              {isLogin ? 'Sign In' : 'Create Account'}
            </Button>
          </form>

          {/* Demo Mode Button */}
          <div className="mt-4 pt-4 border-t border-gray-200">
            <button
              type="button"
              onClick={handleDemoLogin}
              className="w-full h-12 rounded-lg font-bold text-base flex items-center justify-center gap-2 transition-all hover:opacity-90"
              style={{ backgroundColor: '#8b5cf6', color: 'white' }}
            >
              <FlaskConical size={20} />
              Try Demo Mode
            </button>
            <p className="text-xs text-center mt-2" style={{ color: '#64748b' }}>
              No signup required - explore with sample data
            </p>
          </div>

          <div className="mt-6 text-center">
            <button
              type="button"
              onClick={() => {
                setIsLogin(!isLogin)
                setError('')
              }}
              className="text-sm font-medium hover:underline"
              style={{ color: '#0d7ff2' }}
            >
              {isLogin ? "Don't have an account? Sign up" : 'Already have an account? Sign in'}
            </button>
          </div>
        </Card>

        <p className="text-center text-xs text-slate-400 mt-6">
          For physiotherapists in Bangladesh
        </p>
      </div>
    </div>
  )
}

export default AuthPage
