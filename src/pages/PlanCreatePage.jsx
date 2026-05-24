import { useState, useEffect } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { Check, X, ChevronRight, ChevronLeft, Play } from 'lucide-react'
import { useAuth } from '../hooks/useAuth'
import { usePatients } from '../hooks/usePatients'
import { useExercises } from '../hooks/useExercises'
import { useAssessments } from '../hooks/useAssessments'
import { useTheme } from '../hooks/useTheme'
import { useIsDesktop, useIsWide } from '../hooks/useMediaQuery'
import AppShell from '../components/layout/AppShell'
import Button from '../components/ui/Button'
import Card from '../components/ui/Card'
import Badge from '../components/ui/Badge'
import Avatar from '../components/ui/Avatar'
import Textarea from '../components/ui/Textarea'
import PainScale from '../components/assessment/inputs/PainScale'

const STEP_LABELS = [
  { en: 'Quick check', bn: 'দ্রুত মূল্যায়ন' },
  { en: 'Exercises',   bn: 'ব্যায়াম' },
  { en: 'Review',      bn: 'পর্যালোচনা' },
]

const PlanCreatePage = () => {
  const { patientId } = useParams()
  const [searchParams] = useSearchParams()
  const assessmentId = searchParams.get('assessment_id')
  const navigate = useNavigate()
  const { isDemo } = useAuth()
  const { patients } = usePatients()
  const { exercises, getYoutubeId } = useExercises()
  const { assessments, getById } = useAssessments(patientId)
  const { lang } = useTheme()
  const isDesktop = useIsDesktop()
  const isWide = useIsWide()

  const [patient, setPatient] = useState(null)
  const [step, setStep] = useState(1)
  const [pain, setPain] = useState(5)
  const [goals, setGoals] = useState('')
  const [selected, setSelected] = useState(new Set())
  const [done, setDone] = useState(false)
  const [shareToken, setShareToken] = useState(null)

  useEffect(() => {
    setPatient(patients.find(p => p.id === patientId) || null)
  }, [patientId, patients])

  // Prefill from linked assessment if present
  useEffect(() => {
    if (!assessmentId) return
    const a = getById(assessmentId)
    if (!a) return
    const ans = a.answers || {}
    if (typeof ans['common-pain-current'] === 'number') setPain(ans['common-pain-current'])
    if (typeof ans['goals-main-goal'] === 'string' && ans['goals-main-goal']) setGoals(ans['goals-main-goal'])
  }, [assessmentId, assessments, getById])

  const toggleEx = id => setSelected(prev => { const s = new Set(prev); s.has(id) ? s.delete(id) : s.add(id); return s })

  const handleCreate = () => {
    const token = crypto.randomUUID()
    setShareToken(token)
    const planData = {
      id: crypto.randomUUID(),
      patient_id: patientId,
      assessment_id: assessmentId || null,
      share_token: token,
      assessment_data: { pain_level: pain, goals },
      exercises: exercises.filter(e => selected.has(e.id)).map(e => ({ ...e, assigned_sets: e.default_sets, assigned_reps: e.default_reps })),
      created_at: new Date().toISOString(),
    }
    const existing = JSON.parse(localStorage.getItem(`demo-plans-${patientId}`) || '[]')
    localStorage.setItem(`demo-plans-${patientId}`, JSON.stringify([planData, ...existing]))
    localStorage.setItem(`demo-plan-${token}`, JSON.stringify(planData))
    setDone(true)
  }

  if (!patient) return (
    <div style={{ minHeight: '100vh', background: 'var(--color-bg)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <p style={{ color: 'var(--color-text-muted)' }}>{lang === 'bn' ? 'রোগী পাওয়া যায়নি' : 'Patient not found'}</p>
    </div>
  )

  if (done) return (
    <div style={{ minHeight: '100vh', background: 'var(--color-bg)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '0 24px', textAlign: 'center' }}>
      <div style={{ width: 80, height: 80, borderRadius: '50%', background: 'var(--color-primary-soft)', color: 'var(--color-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 20 }}>
        <Check size={40} />
      </div>
      <div style={{ fontSize: 22, fontWeight: 600, color: 'var(--color-text)', letterSpacing: '-0.02em', marginBottom: 8 }}>
        {lang === 'bn' ? 'প্ল্যান তৈরি হয়েছে!' : 'Plan created!'}
      </div>
      <div style={{ fontSize: 14, color: 'var(--color-text-muted)', marginBottom: 28, lineHeight: 1.5 }}>
        {lang === 'bn' ? `${patient.name} এর জন্য ${selected.size}টি ব্যায়াম` : `${selected.size} exercises added for ${patient.name}`}
      </div>
      <div style={{ width: '100%', maxWidth: 400, display: 'flex', flexDirection: 'column', gap: 10 }}>
        <Button full size="lg" onClick={() => navigate(`/plans/${shareToken}`)} style={{ background: 'var(--color-whatsapp)', color: '#052E16', border: 'none' }}>
          {lang === 'bn' ? 'হোয়াটসঅ্যাপে শেয়ার' : 'Share on WhatsApp'}
        </Button>
        <Button full size="md" variant="ghost" onClick={() => navigate(`/patients/${patientId}`)}>
          {lang === 'bn' ? 'পরে' : 'Later'}
        </Button>
      </div>
    </div>
  )

  const stepper = (
    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
      {STEP_LABELS.map((l, i) => {
        const idx = i + 1, active = step === idx, finished = step > idx
        return (
          <div key={i} style={{ display: 'flex', alignItems: 'center', flex: i < 2 ? 1 : 'none' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <div style={{ width: 26, height: 26, borderRadius: '50%', background: finished || active ? 'var(--color-primary)' : 'var(--color-surface-muted)', color: finished || active ? '#fff' : 'var(--color-text-muted)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700, flexShrink: 0 }}>
                {finished ? <Check size={13} strokeWidth={2.8} /> : idx}
              </div>
              <span style={{ fontSize: 13, fontWeight: active ? 600 : 500, color: active ? 'var(--color-text)' : 'var(--color-text-muted)' }}>{l[lang]}</span>
            </div>
            {i < 2 && <div style={{ flex: 1, height: 2, background: finished ? 'var(--color-primary)' : 'var(--color-border)', margin: '0 10px', borderRadius: 1 }} />}
          </div>
        )
      })}
    </div>
  )

  const stepContent = (
    <>
      {step === 1 && (
        <div style={{
          display: isDesktop ? 'grid' : 'flex',
          gridTemplateColumns: isDesktop ? '1fr 1fr' : undefined,
          flexDirection: isDesktop ? undefined : 'column',
          gap: 18,
        }}>
          <Card padding="md">
            <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--color-text)', marginBottom: 4 }}>{lang === 'bn' ? 'ব্যথার মাত্রা' : 'Pain level'}</div>
            <div style={{ fontSize: 12, color: 'var(--color-text-muted)', marginBottom: 14 }}>{lang === 'bn' ? 'রোগী কেমন অনুভব করছেন?' : 'How is the patient feeling?'}</div>
            <PainScale value={pain} onChange={setPain} />
          </Card>

          <Card padding="md">
            <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--color-text)', marginBottom: 8 }}>{lang === 'bn' ? 'লক্ষ্য' : 'Goals'}</div>
            <Textarea placeholder={lang === 'bn' ? 'যেমন: সিঁড়ি ওঠা, ৩০ মিনিট হাঁটা…' : 'e.g. climb stairs, walk 30 min…'} value={goals} onChange={e => setGoals(e.target.value)} />
          </Card>

          {assessmentId && (
            <div style={{ gridColumn: isDesktop ? '1 / -1' : undefined }}>
              <Badge variant="success" dot>
                {lang === 'bn' ? 'সাম্প্রতিক মূল্যায়ন থেকে প্রিফিল' : 'Prefilled from recent assessment'}
              </Badge>
            </div>
          )}
        </div>
      )}

      {step === 2 && (
        <div>
          <div style={{ fontSize: 13, color: 'var(--color-text-muted)', marginBottom: 12 }}>
            {lang === 'bn' ? `${selected.size}টি নির্বাচিত` : `${selected.size} selected`}
          </div>
          <div style={{
            display: 'grid',
            gridTemplateColumns: isWide ? 'repeat(3, 1fr)' : isDesktop ? 'repeat(2, 1fr)' : '1fr',
            gap: 10,
          }}>
            {exercises.map(e => {
              const sel = selected.has(e.id)
              const thumb = getYoutubeId(e.youtube_url)
              return (
                <Card key={e.id} padding="sm" onClick={() => toggleEx(e.id)} style={{ borderColor: sel ? 'var(--color-primary)' : 'var(--color-border)', background: sel ? 'var(--color-primary-soft)' : 'var(--color-surface)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <div style={{ width: 56, height: 56, borderRadius: 10, flexShrink: 0, background: thumb ? `url(https://img.youtube.com/vi/${thumb}/mqdefault.jpg) center/cover` : 'var(--color-surface-muted)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      {!thumb && <Play size={14} style={{ color: 'var(--color-text-muted)' }} />}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--color-text)' }}>{e.title}</div>
                      <div style={{ fontSize: 12, color: 'var(--color-text-muted)', marginTop: 2 }}>
                        {lang === 'bn' ? `${e.default_sets} সেট × ${e.default_reps} বার` : `${e.default_sets} sets × ${e.default_reps} reps`}
                      </div>
                    </div>
                    <div style={{ width: 24, height: 24, borderRadius: '50%', flexShrink: 0, background: sel ? 'var(--color-primary)' : 'transparent', border: `1.5px solid ${sel ? 'var(--color-primary)' : 'var(--color-border-strong)'}`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      {sel && <Check size={13} color="#fff" strokeWidth={2.5} />}
                    </div>
                  </div>
                </Card>
              )
            })}
          </div>
        </div>
      )}

      {step === 3 && (
        <div style={{
          display: 'grid',
          gridTemplateColumns: isWide ? '1fr 1fr' : '1fr',
          gap: 12,
        }}>
          <Card padding="md">
            <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: '.04em', marginBottom: 10 }}>{lang === 'bn' ? 'রোগী' : 'Patient'}</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <Avatar name={patient.name} size={42} />
              <div>
                <div style={{ fontSize: 15, fontWeight: 600, color: 'var(--color-text)' }}>{patient.name}</div>
                <div style={{ fontSize: 12, color: 'var(--color-text-muted)' }}>{patient.condition || patient.phone}</div>
              </div>
            </div>
          </Card>
          <Card padding="md">
            <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: '.04em', marginBottom: 10 }}>{lang === 'bn' ? 'সারসংক্ষেপ' : 'Summary'}</div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: goals ? 10 : 0 }}>
              <Badge variant={pain >= 7 ? 'danger' : pain >= 4 ? 'warning' : 'success'} dot>{lang === 'bn' ? 'ব্যথা' : 'Pain'} {pain}/10</Badge>
              {assessmentId && <Badge variant="success">{lang === 'bn' ? 'মূল্যায়ন সংযুক্ত' : 'Linked to assessment'}</Badge>}
            </div>
            {goals && <div style={{ fontSize: 13, color: 'var(--color-text-muted)', lineHeight: 1.5, paddingTop: 8, borderTop: '1px solid var(--color-border)' }}>{goals}</div>}
          </Card>
          <Card padding="md" style={{ gridColumn: isWide ? '1 / -1' : undefined }}>
            <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: '.04em', marginBottom: 10 }}>
              {lang === 'bn' ? `${selected.size}টি ব্যায়াম` : `${selected.size} exercises`}
            </div>
            <div style={{
              display: 'grid',
              gridTemplateColumns: isDesktop ? '1fr 1fr' : '1fr',
              gap: 8,
            }}>
              {exercises.filter(e => selected.has(e.id)).map(e => (
                <div key={e.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 12px', borderRadius: 8, background: 'var(--color-surface-muted)' }}>
                  <span style={{ fontSize: 14, color: 'var(--color-text)' }}>{e.title}</span>
                  <span style={{ fontSize: 12, color: 'var(--color-text-muted)' }}>{e.default_sets}×{e.default_reps}</span>
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}
    </>
  )

  const navButtons = (
    <div style={{
      display: 'flex', gap: 10,
      padding: isDesktop ? 0 : '12px 18px',
      background: isDesktop ? 'transparent' : 'var(--color-bg)',
      borderTop: isDesktop ? 'none' : '1px solid var(--color-border)',
    }}>
      <Button variant="outline" size="lg" style={{ flex: 1 }} icon={step === 1 ? X : ChevronLeft} onClick={() => step === 1 ? navigate(`/patients/${patientId}`) : setStep(step - 1)}>
        {step === 1 ? (lang === 'bn' ? 'বাতিল' : 'Cancel') : (lang === 'bn' ? 'পিছনে' : 'Back')}
      </Button>
      <Button size="lg" style={{ flex: 1 }} icon={step === 3 ? Check : ChevronRight} onClick={() => step === 3 ? handleCreate() : setStep(step + 1)}>
        {step === 3 ? (lang === 'bn' ? 'প্ল্যান তৈরি' : 'Create plan') : (lang === 'bn' ? 'পরবর্তী' : 'Next')}
      </Button>
    </div>
  )

  return (
    <AppShell
      title={lang === 'bn' ? 'নতুন প্ল্যান' : 'New treatment plan'}
      subtitle={patient.name}
      onBack={() => step === 1 ? navigate(`/patients/${patientId}`) : setStep(step - 1)}
      mobileHeader={!isDesktop}
      mobileBottomNav={false}
      contentMaxWidth={1100}
    >
      <div style={{ marginBottom: 20 }}>
        {stepper}
      </div>

      {stepContent}

      <div style={{ marginTop: 24 }}>
        {navButtons}
      </div>
    </AppShell>
  )
}

export default PlanCreatePage
