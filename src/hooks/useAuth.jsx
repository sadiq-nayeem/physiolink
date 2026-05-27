import { createContext, useContext, useState, useEffect } from 'react'
import { supabase, isSupabaseConfigured } from '../lib/supabase'

// Demo data
const DEMO_USER = {
  id: 'demo-user-id',
  email: 'demo@physiolink.bd',
  full_name: 'Dr. Rahman (Demo)',
}

const DEMO_PATIENTS = [
  {
    id: 'demo-patient-1',
    therapist_id: 'demo-user-id',
    name: 'Fatema Begum',
    phone: '01712345678',
    condition: 'Lower back pain',
    created_at: new Date().toISOString(),
  },
  {
    id: 'demo-patient-2',
    therapist_id: 'demo-user-id',
    name: 'Ahmed Rahman',
    phone: '01812345678',
    condition: 'Post-knee surgery recovery',
    created_at: new Date(Date.now() - 86400000).toISOString(),
  },
  {
    id: 'demo-patient-3',
    therapist_id: 'demo-user-id',
    name: 'Rahim Uddin',
    phone: '01912345678',
    condition: 'Shoulder impingement',
    created_at: new Date(Date.now() - 172800000).toISOString(),
  },
]

const DEMO_EXERCISES = [
  {
    id: 'demo-ex-1',
    therapist_id: 'demo-user-id',
    title: 'Knee Strengthening - Squats',
    youtube_url: 'https://www.youtube.com/watch?v=SW_C1A-rejs',
    description: 'Basic bodyweight squats for knee rehabilitation',
    default_sets: 3,
    default_reps: 10,
    created_at: new Date().toISOString(),
  },
  {
    id: 'demo-ex-2',
    therapist_id: 'demo-user-id',
    title: 'Shoulder Circles',
    youtube_url: 'https://www.youtube.com/watch?v=4WqT5Q2-9pY',
    description: 'Gentle shoulder mobility exercise',
    default_sets: 2,
    default_reps: 15,
    created_at: new Date().toISOString(),
  },
  {
    id: 'demo-ex-3',
    therapist_id: 'demo-user-id',
    title: 'Cat-Cow Stretch',
    youtube_url: 'https://www.youtube.com/watch?v=kqnua4rHVVA',
    description: 'Spine flexibility exercise for back pain',
    default_sets: 3,
    default_reps: 8,
    created_at: new Date().toISOString(),
  },
]

const AuthContext = createContext({})

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [isDemo, setIsDemo] = useState(false)

  useEffect(() => {
    // Check for demo user in localStorage
    const demoUser = localStorage.getItem('demoUser')
    if (demoUser) {
      const parsed = JSON.parse(demoUser)
      setUser(parsed)
      setProfile(parsed)
      setIsDemo(true)
      setLoading(false)
      return
    }

    if (!isSupabaseConfigured) {
      setLoading(false)
      return
    }

    // Safety net: never let the splash spinner hang forever. If getSession
    // stalls (stale token refresh, offline, SW serving a broken bundle), flip
    // loading off after a few seconds so the app renders instead of looping.
    const failsafe = setTimeout(() => setLoading(false), 5000)

    // Check active session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null)
      if (session?.user) {
        fetchProfile(session.user.id)
      } else {
        setLoading(false)
      }
    }).catch(() => setLoading(false))

    // Listen for auth changes. The callback MUST stay synchronous — awaiting
    // other supabase calls (e.g. fetchProfile) inside it can deadlock the auth
    // lock and hang the app. Defer the profile fetch instead.
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      setUser(session?.user ?? null)
      if (session?.user) {
        setTimeout(() => fetchProfile(session.user.id), 0)
      } else {
        setProfile(null)
        setLoading(false)
      }
    })

    return () => {
      clearTimeout(failsafe)
      subscription.unsubscribe()
    }
  }, [])

  const fetchProfile = async (userId) => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single()

      if (error) {
        if (error.code !== 'PGRST116') {
          console.error('Error fetching profile:', error)
        }
      } else {
        setProfile(data)
      }
    } catch (err) {
      console.error('Error fetching profile:', err)
    }
    setLoading(false)
  }

  const signUp = async (email, password, fullName) => {
    if (!isSupabaseConfigured) {
      return { error: 'Supabase not configured. Please set up your .env.local file.' }
    }

    try {
      // Profile row is created by the `on_auth_user_created` DB trigger,
      // which reads full_name from user metadata. No client insert needed
      // (it would fail RLS when email confirmation leaves no active session).
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: { full_name: fullName },
        },
      })

      if (error) throw error

      return { error: null }
    } catch (error) {
      return { error: error.message }
    }
  }

  const signIn = async (email, password) => {
    if (!isSupabaseConfigured) {
      return { error: 'Supabase not configured. Please set up your .env.local file.' }
    }

    try {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      })
      return { error: error?.message || null }
    } catch (error) {
      return { error: error.message }
    }
  }

  const loginAsDemo = () => {
    const demoUserData = {
      id: 'demo-user',
      email: 'demo@physiolink.bd',
      full_name: 'Dr. Rahman (Demo)',
    }
    localStorage.setItem('demoUser', JSON.stringify(demoUserData))
    setUser(demoUserData)
    setProfile(demoUserData)
    setIsDemo(true)
    setLoading(false)
  }

  const signOut = async () => {
    localStorage.removeItem('demoUser')
    setIsDemo(false)

    // Always clear local auth state immediately. A demo user has no real
    // Supabase session, so onAuthStateChange never fires SIGNED_OUT — relying
    // on it left `user` set and the app "logged in" until a cache wipe.
    setUser(null)
    setProfile(null)

    if (!isSupabaseConfigured) return

    try {
      await supabase.auth.signOut()
    } catch (error) {
      console.error('Error signing out:', error)
    }
  }

  const value = {
    user,
    profile,
    loading,
    signUp,
    signIn,
    signOut,
    loginAsDemo,
    isConfigured: isSupabaseConfigured,
    isDemo,
    demoData: {
      patients: DEMO_PATIENTS,
      exercises: DEMO_EXERCISES,
    },
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}
