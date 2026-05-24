import { useState } from 'react'
import { Check, Copy, ExternalLink, FlaskConical } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'

const STEPS = [
  {
    num: 1,
    title: 'Create a Supabase account',
    desc: 'Go to supabase.com and sign up for a free account.',
    link: { label: 'Open Supabase →', href: 'https://supabase.com' },
  },
  {
    num: 2,
    title: 'Create a new project',
    desc: 'Click "New Project", choose a name, and select the Singapore region for best latency in Bangladesh.',
  },
  {
    num: 3,
    title: 'Copy your API keys',
    desc: 'In your project: go to Settings → API. Copy the Project URL and the anon public key.',
  },
  {
    num: 4,
    title: 'Create .env.local',
    desc: 'Create a file named .env.local in the physiolink-bd/ folder with these values:',
    code: 'VITE_SUPABASE_URL=https://your-project.supabase.co\nVITE_SUPABASE_ANON_KEY=your-anon-key-here',
  },
  {
    num: 5,
    title: 'Restart the dev server',
    desc: 'Stop the server (Ctrl+C) and run:',
    code: 'npm run dev',
  },
]

const CopyBtn = ({ text }) => {
  const [copied, setCopied] = useState(false)
  const copy = () => { navigator.clipboard.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 1800) }
  return (
    <button onClick={copy} style={{ position: 'absolute', top: 10, right: 10, background: copied ? 'var(--color-primary)' : 'rgba(255,255,255,.15)', border: 'none', borderRadius: 8, padding: '5px 10px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 5, fontSize: 12, color: '#fff', fontWeight: 600, transition: 'background 0.2s' }}>
      {copied ? <><Check size={13} /> Copied!</> : <><Copy size={13} /> Copy</>}
    </button>
  )
}

const SetupPage = () => {
  const navigate = useNavigate()
  const { loginAsDemo } = useAuth()
  const handleDemo = () => {
    loginAsDemo()
    navigate('/')
  }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--color-bg)', padding: '32px 18px 48px' }}>
      <div style={{ maxWidth: 560, margin: '0 auto' }}>
        {/* Brand */}
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div style={{ fontSize: 22, fontWeight: 700, color: 'var(--color-text)', letterSpacing: '-0.025em' }}>PhysioLink BD</div>
          <div style={{ marginTop: 8, fontSize: 26, fontWeight: 700, color: 'var(--color-text)', letterSpacing: '-0.03em', lineHeight: 1.2 }}>Setup Required</div>
          <div style={{ marginTop: 8, fontSize: 15, color: 'var(--color-text-muted)', lineHeight: 1.6 }}>
            Connect PhysioLink BD to Supabase to enable patient data storage.
          </div>
        </div>

        {/* Try demo */}
        <div style={{ background: 'color-mix(in oklab, var(--color-primary) 10%, var(--color-surface))', border: '1.5px solid color-mix(in oklab, var(--color-primary) 25%, transparent)', borderRadius: 16, padding: '18px 20px', marginBottom: 28, display: 'flex', gap: 14, alignItems: 'center' }}>
          <div style={{ width: 44, height: 44, borderRadius: 14, background: 'var(--color-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <FlaskConical size={22} color="#fff" />
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 15, fontWeight: 700, color: 'var(--color-text)', marginBottom: 2 }}>Try Demo Mode</div>
            <div style={{ fontSize: 13, color: 'var(--color-text-muted)' }}>Explore all features with sample data — no setup needed.</div>
          </div>
          <button onClick={handleDemo} style={{ flexShrink: 0, height: 38, padding: '0 18px', borderRadius: 10, background: 'var(--color-primary)', border: 'none', color: '#fff', fontSize: 13, fontWeight: 700, cursor: 'pointer', whiteSpace: 'nowrap' }}>
            Try Demo
          </button>
        </div>

        {/* Steps */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {STEPS.map((step, i) => (
            <div key={i} style={{ background: 'var(--color-surface)', borderRadius: 16, padding: '20px 20px 18px', boxShadow: 'var(--shadow)' }}>
              <div style={{ display: 'flex', gap: 14, alignItems: 'flex-start' }}>
                <div style={{ width: 34, height: 34, borderRadius: 10, background: 'var(--color-primary)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 15, fontWeight: 700, flexShrink: 0 }}>
                  {step.num}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 15, fontWeight: 700, color: 'var(--color-text)', marginBottom: 4 }}>{step.title}</div>
                  <div style={{ fontSize: 14, color: 'var(--color-text-muted)', lineHeight: 1.55 }}>{step.desc}</div>
                  {step.link && (
                    <a href={step.link.href} target="_blank" rel="noopener" style={{ display: 'inline-flex', alignItems: 'center', gap: 5, marginTop: 10, fontSize: 13, fontWeight: 600, color: 'var(--color-primary)', textDecoration: 'none' }}>
                      <ExternalLink size={14} />{step.link.label}
                    </a>
                  )}
                  {step.code && (
                    <div style={{ position: 'relative', marginTop: 12 }}>
                      <pre style={{ background: '#0C1210', borderRadius: 12, padding: '14px 16px', fontSize: 13, color: '#9ECDB8', overflowX: 'auto', margin: 0, lineHeight: 1.6, paddingRight: 80 }}>
                        {step.code}
                      </pre>
                      <CopyBtn text={step.code} />
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Footer note */}
        <div style={{ marginTop: 24, textAlign: 'center', fontSize: 13, color: 'var(--color-text-muted)', lineHeight: 1.6 }}>
          Need help? Check the{' '}
          <a href="https://supabase.com/docs" target="_blank" rel="noopener" style={{ color: 'var(--color-primary)', fontWeight: 600 }}>Supabase docs</a>
          {' '}or open an issue on GitHub.
        </div>
      </div>
    </div>
  )
}

export default SetupPage
