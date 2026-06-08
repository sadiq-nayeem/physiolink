import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Copy, Check, Play } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../hooks/useAuth'
import { usePatients } from '../hooks/usePatients'
import { useTheme, toBn } from '../hooks/useTheme'
import { useIsDesktop, useIsWide } from '../hooks/useMediaQuery'
import AppShell from '../components/layout/AppShell'
import Card from '../components/ui/Card'
import Button from '../components/ui/Button'

const WhatsAppIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3.5 20.5l1.3-4.6a8.5 8.5 0 111 .7z" />
    <path d="M9 10c.3 1 1 2.3 2 3.3 1 1 2.2 1.5 3.2 1.8l.9-.9c.3-.3.7-.3 1 0l1.2.7c.3.2.4.6.2.9l-.7.9c-.6.8-1.7.9-2.8.6-1.5-.4-3.1-1.4-4.3-2.7C8.3 13.3 7.4 11.7 7 10.2c-.3-1 0-2 .7-2.6l.8-.7c.3-.2.7-.1.9.2l.7 1.2c.2.3.2.7-.1 1L9 9.5c-.1.2-.1.4 0 .5z" fill="currentColor" />
  </svg>
)

const PlanDetailPage = () => {
  const { shareToken } = useParams()
  const navigate = useNavigate()
  const { isDemo } = useAuth()
  const { patients } = usePatients()
  const { lang } = useTheme()
  const isDesktop = useIsDesktop()
  const isWide = useIsWide()
  const [plan, setPlan] = useState(null)
  const [patient, setPatient] = useState(null)
  const [loading, setLoading] = useState(true)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (isDemo) {
      const raw = localStorage.getItem(`demo-plan-${shareToken}`)
      if (raw) {
        const p = JSON.parse(raw)
        setPlan(p)
        setPatient(patients.find(pt => pt.id === p.patient_id) || null)
      }
      setLoading(false)
    } else {
      supabase?.from('treatment_plans').select('*').eq('share_token', shareToken).single().then(({ data }) => {
        if (data) {
          setPlan(data)
          supabase.from('patients').select('*').eq('id', data.patient_id).single().then(({ data: pd }) => setPatient(pd))
        }
        setLoading(false)
      })
    }
  }, [shareToken, isDemo, patients])

  const shareUrl = (() => {
    const base = `${window.location.origin}/view/${shareToken}`
    if (!isDemo || !plan) return base
    const payload = JSON.stringify({
      exercises: plan.exercises,
      assessment_data: plan.assessment_data,
      created_at: plan.created_at,
      patient_name: patient?.name,
      patient_condition: patient?.condition,
    })
    return `${base}?d=${encodeURIComponent(btoa(encodeURIComponent(payload)))}`
  })()
  const waMsg = lang === 'bn'
    ? `আসসালামু আলাইকুম। আপনার ফিজিওথেরাপি ব্যায়াম পরিকল্পনা এখানে: ${shareUrl}`
    : `Hi, your physiotherapy exercise plan is ready: ${shareUrl}`

  const shareOnWhatsApp = () => window.open(`https://wa.me/?text=${encodeURIComponent(waMsg)}`, '_blank')
  const copyLink = () => { navigator.clipboard.writeText(shareUrl); setCopied(true); setTimeout(() => setCopied(false), 1500) }

  if (loading) return (
    <div style={{ minHeight: '100vh', background: 'var(--color-bg)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ width: 32, height: 32, borderRadius: '50%', border: '3px solid var(--color-primary-soft)', borderTopColor: 'var(--color-primary)', animation: 'spin 0.8s linear infinite' }} />
    </div>
  )

  if (!plan) return (
    <div style={{ minHeight: '100vh', background: 'var(--color-bg)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <p style={{ color: 'var(--color-text-muted)' }}>{lang === 'bn' ? 'প্ল্যান পাওয়া যায়নি' : 'Plan not found'}</p>
    </div>
  )

  const exercises = plan.exercises || []

  const headerCard = (
    <div style={{ marginBottom: 20 }}>
      <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: '.05em', marginBottom: 4 }}>
        {lang === 'bn' ? 'প্ল্যান' : 'Plan'} · {new Date(plan.created_at).toLocaleDateString(lang === 'bn' ? 'bn-BD' : 'en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
      </div>
      <div style={{ fontSize: 24, fontWeight: 600, color: 'var(--color-text)', letterSpacing: '-0.025em', lineHeight: 1.2 }}>
        {patient?.name || (lang === 'bn' ? 'অজানা রোগী' : 'Unknown patient')}
      </div>
      <div style={{ fontSize: 13, color: 'var(--color-text-muted)', marginTop: 4 }}>
        {patient?.condition && `${patient.condition} · `}
        {lang === 'bn' ? `${toBn(exercises.length)}টি ব্যায়াম` : `${exercises.length} exercises`}
      </div>
    </div>
  )

  const shareCard = (
    <Card padding="none" style={{ overflow: 'hidden' }}>
      <div style={{ padding: 16, background: `color-mix(in oklab, var(--color-whatsapp) 10%, var(--color-surface))`, borderBottom: '1px solid var(--color-border)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
          <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'var(--color-whatsapp)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff' }}>
            <WhatsAppIcon />
          </div>
          <div>
            <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--color-text)' }}>{lang === 'bn' ? 'হোয়াটসঅ্যাপ বার্তা' : 'WhatsApp preview'}</div>
            {patient && <div style={{ fontSize: 11, color: 'var(--color-text-muted)' }}>{patient.name} · {patient.phone}</div>}
          </div>
        </div>
        <div style={{ background: 'var(--color-surface)', borderRadius: 10, padding: 12, fontSize: 13, color: 'var(--color-text)', lineHeight: 1.5, border: '1px solid var(--color-border)' }}>
          {lang === 'bn' ? 'আসসালামু আলাইকুম। আপনার ফিজিওথেরাপি ব্যায়াম পরিকল্পনা এখানে:' : 'Hi, your physiotherapy exercise plan is ready:'}
          <div style={{ marginTop: 6, color: 'var(--color-primary)', fontWeight: 500, wordBreak: 'break-all' }}>{shareUrl}</div>
        </div>
      </div>
      <div style={{ padding: 12, display: 'flex', gap: 8 }}>
        <Button full size="md" onClick={shareOnWhatsApp} style={{ background: 'var(--color-whatsapp)', color: '#052E16', border: 'none' }}>
          <WhatsAppIcon />{lang === 'bn' ? 'হোয়াটসঅ্যাপে শেয়ার' : 'Share'}
        </Button>
        <Button variant="outline" size="md" icon={copied ? Check : Copy} onClick={copyLink}>
          {copied ? (lang === 'bn' ? 'হয়েছে' : 'Copied') : (lang === 'bn' ? 'কপি' : 'Copy')}
        </Button>
      </div>
    </Card>
  )

  const exercisesList = (
    <>
      <div style={{ fontSize: 16, fontWeight: 600, color: 'var(--color-text)', marginBottom: 12, letterSpacing: '-0.015em' }}>
        {lang === 'bn' ? 'ব্যায়ামসমূহ' : 'Exercises'}
      </div>
      <div style={{
        display: 'grid',
        gridTemplateColumns: isDesktop && !isWide ? '1fr 1fr' : '1fr',
        gap: 8,
      }}>
        {exercises.map((e, i) => (
          <Card key={e.id || i} padding="sm">
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <div style={{ width: 30, height: 30, borderRadius: 999, flexShrink: 0, background: 'var(--color-primary-soft)', color: 'var(--color-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}>
                {lang === 'bn' ? toBn(i + 1) : i + 1}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--color-text)', letterSpacing: '-0.01em' }}>{e.title}</div>
                <div style={{ fontSize: 12, color: 'var(--color-text-muted)', marginTop: 2 }}>
                  {lang === 'bn'
                    ? `${e.assigned_sets || e.default_sets} সেট × ${e.assigned_reps || e.default_reps} বার`
                    : `${e.assigned_sets || e.default_sets}×${e.assigned_reps || e.default_reps}`}
                  {e.description && ` · ${e.description}`}
                </div>
              </div>
              <div style={{ width: 32, height: 32, borderRadius: 8, background: 'var(--color-surface-muted)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--color-text-muted)' }}>
                <Play size={12} />
              </div>
            </div>
          </Card>
        ))}
      </div>
    </>
  )

  return (
    <AppShell
      title={isDesktop ? (lang === 'bn' ? 'চিকিৎসা পরিকল্পনা' : 'Treatment plan') : undefined}
      subtitle={isDesktop ? (patient?.name || '') : undefined}
      onBack={() => navigate(patient ? `/patients/${patient.id}` : '/patients')}
      mobileHeader={!isDesktop}
    >
      {!isDesktop && headerCard}

      <div style={{
        display: 'grid',
        gridTemplateColumns: isWide ? '1fr 1.4fr' : '1fr',
        gap: isDesktop ? 20 : 16,
      }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: isDesktop ? 16 : 12 }}>
          {isDesktop && headerCard}
          {shareCard}
        </div>
        <div>
          {exercisesList}
        </div>
      </div>
    </AppShell>
  )
}

export default PlanDetailPage
