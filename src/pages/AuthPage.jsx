import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Eye, EyeOff, FlaskConical, Stethoscope, Activity, Users, ShieldCheck } from 'lucide-react'
import { useAuth } from '../hooks/useAuth'
import { useTheme } from '../hooks/useTheme'
import { useIsDesktop } from '../hooks/useMediaQuery'
import Button from '../components/ui/Button'
import Input from '../components/ui/Input'

const AuthPage = () => {
  const navigate = useNavigate()
  const { signIn, signUp, loginAsDemo } = useAuth()
  const { lang, toggleLang } = useTheme()
  const isDesktop = useIsDesktop()
  const [tab, setTab] = useState('in')
  const [showPw, setShowPw] = useState(false)
  const [formData, setFormData] = useState({ email: '', password: '', fullName: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const t = {
    signin: { en: 'Sign In', bn: 'সাইন ইন' },
    signup: { en: 'Sign Up', bn: 'নিবন্ধন' },
    name: { en: 'Full Name', bn: 'পূর্ণ নাম' },
    namePh: { en: 'Dr. Rahman', bn: 'ডা. রহমান' },
    email: { en: 'Email', bn: 'ইমেইল' },
    password: { en: 'Password', bn: 'পাসওয়ার্ড' },
    demo: { en: 'Try Demo Mode', bn: 'ডেমো মোডে চেষ্টা করুন' },
    demoSub: { en: 'No sign-up needed — explore with sample data', bn: 'নিবন্ধন ছাড়াই নমুনা ডেটা দেখুন' },
    tagline: { en: 'For physiotherapists in Bangladesh', bn: 'বাংলাদেশের ফিজিওথেরাপিস্টদের জন্য' },
    nameErr: { en: 'Please enter your name', bn: 'আপনার নাম লিখুন' },
    unexpected: { en: 'An unexpected error occurred', bn: 'অপ্রত্যাশিত সমস্যা হয়েছে' },
    welcome: { en: 'Welcome back', bn: 'স্বাগতম' },
    create: { en: 'Create your account', bn: 'অ্যাকাউন্ট তৈরি করুন' },
    pitch: { en: 'Manage patients, build exercise plans, and share treatment via WhatsApp — all from one app.', bn: 'রোগী ব্যবস্থাপনা, ব্যায়াম প্ল্যান, হোয়াটসঅ্যাপে শেয়ার — সব এক জায়গায়।' },
    f1: { en: 'Patient records and history', bn: 'রোগী রেকর্ড ও ইতিহাস' },
    f2: { en: 'Custom exercise library', bn: 'কাস্টম ব্যায়াম লাইব্রেরি' },
    f3: { en: 'Secure and private', bn: 'নিরাপদ ও গোপনীয়' },
  }
  const L = k => t[k][lang] || t[k].en

  const handleDemoLogin = () => {
    loginAsDemo()
    navigate('/')
  }

  const handleSubmit = async e => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      if (tab === 'in') {
        const { error: err } = await signIn(formData.email, formData.password)
        if (err) setError(err)
        else navigate('/')
      } else {
        if (!formData.fullName.trim()) { setError(L('nameErr')); setLoading(false); return }
        const { error: err } = await signUp(formData.email, formData.password, formData.fullName)
        if (err) setError(err)
        else navigate('/')
      }
    } catch { setError(L('unexpected')) }
    finally { setLoading(false) }
  }

  const formCard = (
    <div style={{ width: '100%', maxWidth: 420 }}>
      {/* Mobile-only brand stack */}
      {!isDesktop && (
        <div style={{ textAlign: 'center', marginBottom: 28 }}>
          <div style={{ width: 72, height: 72, borderRadius: 22, background: 'var(--color-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px', boxShadow: '0 8px 24px color-mix(in oklab, var(--color-primary) 35%, transparent)' }}>
            <Stethoscope size={34} color="#fff" />
          </div>
          <div style={{ fontSize: 24, fontWeight: 700, color: 'var(--color-text)', letterSpacing: '-0.03em' }}>PhysioLink BD</div>
          <div style={{ fontSize: 13, color: 'var(--color-text-muted)', marginTop: 4 }}>{L('tagline')}</div>
        </div>
      )}

      {/* Desktop title row */}
      {isDesktop && (
        <div style={{ marginBottom: 24 }}>
          <div style={{ fontSize: 26, fontWeight: 700, color: 'var(--color-text)', letterSpacing: '-0.03em', lineHeight: 1.15 }}>
            {tab === 'in' ? L('welcome') : L('create')}
          </div>
          <div style={{ fontSize: 13, color: 'var(--color-text-muted)', marginTop: 6 }}>
            {tab === 'in'
              ? (lang === 'bn' ? 'অ্যাকাউন্টে প্রবেশ করুন' : 'Sign in to continue')
              : (lang === 'bn' ? 'নিবন্ধন করে শুরু করুন' : 'Sign up to get started')}
          </div>
        </div>
      )}

      <div style={{
        background: 'var(--color-surface)', borderRadius: 20,
        padding: isDesktop ? 28 : 24,
        boxShadow: isDesktop ? 'none' : 'var(--shadow)',
        border: isDesktop ? '1px solid var(--color-border)' : 'none',
      }}>
        <div style={{ display: 'flex', background: 'var(--color-surface-muted)', borderRadius: 12, padding: 4, marginBottom: 22, position: 'relative' }}>
          {['in', 'up'].map(v => (
            <button key={v} onClick={() => { setTab(v); setError('') }} style={{
              flex: 1, height: 38, borderRadius: 9, border: 'none', cursor: 'pointer', fontSize: 14, fontWeight: 600, transition: 'all 0.18s',
              background: tab === v ? 'var(--color-surface)' : 'transparent',
              color: tab === v ? 'var(--color-primary)' : 'var(--color-text-muted)',
              boxShadow: tab === v ? '0 1px 4px rgba(0,0,0,.08)' : 'none',
            }}>
              {v === 'in' ? L('signin') : L('signup')}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {tab === 'up' && (
            <Input label={L('name')} placeholder={L('namePh')} value={formData.fullName} onChange={e => setFormData({ ...formData, fullName: e.target.value })} required />
          )}
          <Input label={L('email')} type="email" placeholder="your@email.com" value={formData.email} onChange={e => setFormData({ ...formData, email: e.target.value })} required />

          <div>
            <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--color-text-muted)', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '.05em' }}>{L('password')}</div>
            <div style={{ position: 'relative' }}>
              <input
                type={showPw ? 'text' : 'password'}
                placeholder="••••••••"
                value={formData.password}
                onChange={e => setFormData({ ...formData, password: e.target.value })}
                required
                minLength={6}
                style={{ width: '100%', height: 48, borderRadius: 12, border: '1.5px solid var(--color-border)', background: 'var(--color-surface-muted)', color: 'var(--color-text)', fontSize: 15, padding: '0 44px 0 14px', outline: 'none', boxSizing: 'border-box' }}
                onFocus={e => { e.target.style.borderColor = 'var(--color-primary)'; e.target.style.background = 'var(--color-surface)' }}
                onBlur={e => { e.target.style.borderColor = 'var(--color-border)'; e.target.style.background = 'var(--color-surface-muted)' }}
              />
              <button type="button" onClick={() => setShowPw(p => !p)} style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-text-muted)', display: 'flex', padding: 4 }}>
                {showPw ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          {error && (
            <div style={{ padding: '10px 14px', background: 'color-mix(in oklab, var(--color-danger) 10%, var(--color-surface))', border: '1px solid color-mix(in oklab, var(--color-danger) 25%, transparent)', borderRadius: 10, fontSize: 13, color: 'var(--color-danger)' }}>
              {error}
            </div>
          )}

          <Button full type="submit" isLoading={loading} style={{ marginTop: 4 }}>
            {tab === 'in' ? L('signin') : L('signup')}
          </Button>
        </form>

        <div style={{ marginTop: 20, paddingTop: 20, borderTop: '1px solid var(--color-border)' }}>
          <button
            type="button"
            onClick={handleDemoLogin}
            style={{ width: '100%', height: 48, borderRadius: 12, border: '2px solid var(--color-primary)', background: 'color-mix(in oklab, var(--color-primary) 8%, var(--color-surface))', color: 'var(--color-primary)', fontSize: 14, fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, transition: 'all 0.15s' }}
            onMouseEnter={e => { e.currentTarget.style.background = 'color-mix(in oklab, var(--color-primary) 14%, var(--color-surface))' }}
            onMouseLeave={e => { e.currentTarget.style.background = 'color-mix(in oklab, var(--color-primary) 8%, var(--color-surface))' }}
          >
            <FlaskConical size={18} />
            {L('demo')}
          </button>
          <div style={{ textAlign: 'center', fontSize: 12, color: 'var(--color-text-muted)', marginTop: 8 }}>{L('demoSub')}</div>
        </div>
      </div>

      <div style={{ textAlign: 'center', fontSize: 12, color: 'var(--color-text-muted)', marginTop: 20 }}>
        PhysioLink BD · {new Date().getFullYear()}
      </div>
    </div>
  )

  if (!isDesktop) {
    return (
      <div style={{ minHeight: '100vh', background: 'var(--color-bg)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '24px 18px', position: 'relative' }}>
        <div style={{ position: 'absolute', top: 16, right: 16 }}>
          <button onClick={toggleLang} style={{ padding: '6px 12px', borderRadius: 8, border: '1px solid var(--color-border)', background: 'var(--color-surface)', color: 'var(--color-text-muted)', fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>
            {lang === 'bn' ? 'EN' : 'বাং'}
          </button>
        </div>
        {formCard}
      </div>
    )
  }

  // Desktop split-panel
  return (
    <div style={{ minHeight: '100vh', display: 'grid', gridTemplateColumns: '1fr 1fr', background: 'var(--color-bg)' }}>
      {/* Left brand panel */}
      <div style={{
        position: 'relative',
        background: `linear-gradient(135deg, var(--color-primary) 0%, color-mix(in oklab, var(--color-primary) 80%, var(--color-primary-ink)) 100%)`,
        color: '#fff',
        padding: '48px 56px',
        display: 'flex', flexDirection: 'column',
        overflow: 'hidden',
      }}>
        {/* Decorative shapes */}
        <div style={{ position: 'absolute', top: -120, right: -120, width: 380, height: 380, borderRadius: '50%', background: 'rgba(255,255,255,0.08)' }} />
        <div style={{ position: 'absolute', bottom: -180, left: -100, width: 460, height: 460, borderRadius: '50%', background: 'rgba(255,255,255,0.05)' }} />

        <div style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ width: 44, height: 44, borderRadius: 13, background: 'rgba(255,255,255,0.18)', display: 'flex', alignItems: 'center', justifyContent: 'center', backdropFilter: 'blur(8px)' }}>
            <Stethoscope size={22} color="#fff" />
          </div>
          <div style={{ fontSize: 19, fontWeight: 700, letterSpacing: '-0.025em' }}>PhysioLink <span style={{ opacity: 0.7, fontWeight: 500 }}>BD</span></div>
        </div>

        <div style={{ position: 'relative', flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', maxWidth: 460 }}>
          <div style={{ fontSize: 38, fontWeight: 700, letterSpacing: '-0.035em', lineHeight: 1.1, marginBottom: 16 }}>
            {lang === 'bn' ? 'আপনার রোগীদের সেরা যত্ন।' : 'Better care for every patient.'}
          </div>
          <div style={{ fontSize: 15, lineHeight: 1.6, opacity: 0.9, marginBottom: 32 }}>
            {L('pitch')}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {[
              { icon: Users,       text: L('f1') },
              { icon: Activity,    text: L('f2') },
              { icon: ShieldCheck, text: L('f3') },
            ].map((f, i) => {
              const Icon = f.icon
              return (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div style={{ width: 32, height: 32, borderRadius: 9, background: 'rgba(255,255,255,0.18)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <Icon size={16} />
                  </div>
                  <span style={{ fontSize: 14, fontWeight: 500 }}>{f.text}</span>
                </div>
              )
            })}
          </div>
        </div>

        <div style={{ position: 'relative', fontSize: 12, opacity: 0.7 }}>
          {L('tagline')}
        </div>
      </div>

      {/* Right form panel */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '48px 32px', position: 'relative' }}>
        <div style={{ position: 'absolute', top: 24, right: 32 }}>
          <button onClick={toggleLang} style={{ padding: '6px 14px', borderRadius: 9, border: '1px solid var(--color-border)', background: 'var(--color-surface)', color: 'var(--color-text-muted)', fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>
            {lang === 'bn' ? 'EN' : 'বাং'}
          </button>
        </div>
        {formCard}
      </div>
    </div>
  )
}

export default AuthPage
