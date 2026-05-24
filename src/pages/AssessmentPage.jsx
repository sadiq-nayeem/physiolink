import { useState, useEffect, useMemo } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Check, X, ChevronRight, ChevronLeft, Flag, ClipboardList } from 'lucide-react'
import { usePatients } from '../hooks/usePatients'
import { useQuestions } from '../hooks/useQuestions'
import { useAssessments } from '../hooks/useAssessments'
import { useTheme } from '../hooks/useTheme'
import { useIsDesktop } from '../hooks/useMediaQuery'
import AppShell from '../components/layout/AppShell'
import Button from '../components/ui/Button'
import Card from '../components/ui/Card'
import Textarea from '../components/ui/Textarea'
import Badge from '../components/ui/Badge'
import QuestionRenderer, { triggerHits } from '../components/assessment/QuestionRenderer'
import RedFlagBanner from '../components/assessment/RedFlagBanner'
import { CATEGORIES } from '../data/questionBank'

const STEP_LABELS = [
  { id: 'chief',      en: 'Complaint',  bn: 'সমস্যা' },
  { id: 'common',     en: 'History',    bn: 'ইতিহাস' },
  { id: 'red_flag',   en: 'Red flags',  bn: 'সতর্কতা' },
  { id: 'category',   en: 'Specifics',  bn: 'বিশেষ' },
  { id: 'goals',      en: 'Goals',      bn: 'লক্ষ্য' },
]

const AssessmentPage = () => {
  const { patientId } = useParams()
  const navigate = useNavigate()
  const { patients } = usePatients()
  const { questions, loading: qLoading, isOwn } = useQuestions()
  const { create: createAssessment } = useAssessments(patientId)
  const { lang } = useTheme()
  const isDesktop = useIsDesktop()

  const [patient, setPatient] = useState(null)
  const [step, setStep] = useState(1)
  const [answers, setAnswers] = useState({})
  const [notes, setNotes] = useState('')
  const [done, setDone] = useState(false)
  const [savedId, setSavedId] = useState(null)

  useEffect(() => {
    setPatient(patients.find(p => p.id === patientId) || null)
  }, [patientId, patients])

  const chiefComplaint = answers['common-chief-complaint'] || null

  // Group questions by category. Common excludes chief-complaint (asked in step 1 separately).
  const commonQs   = useMemo(() => questions.filter(q => q.category === 'common' && q.id !== 'common-chief-complaint').sort((a, b) => a.sort_order - b.sort_order), [questions])
  const redFlagQs  = useMemo(() => questions.filter(q => q.category === 'red_flag').sort((a, b) => a.sort_order - b.sort_order), [questions])
  const categoryQs = useMemo(() => chiefComplaint
    ? questions.filter(q => q.category === chiefComplaint).sort((a, b) => a.sort_order - b.sort_order)
    : [], [questions, chiefComplaint])
  const goalsQs    = useMemo(() => questions.filter(q => q.category === 'goals').sort((a, b) => a.sort_order - b.sort_order), [questions])
  const customQs   = useMemo(() => questions.filter(q =>
    isOwn(q) && (q.category === 'custom' || q.category === chiefComplaint || q.category === 'goals')
  ).sort((a, b) => a.sort_order - b.sort_order), [questions, chiefComplaint, isOwn])

  // Evaluate red flags across ALL answered questions, not just the red_flag block
  // (some category Qs are flagged too, e.g. cauda equina questions in lower_back).
  const triggeredFlags = useMemo(() => {
    const ids = []
    for (const q of questions) {
      if (!q.is_red_flag) continue
      if (triggerHits(q.red_flag_trigger, answers[q.id])) ids.push(q.id)
    }
    return ids
  }, [questions, answers])

  const setAnswer = (qid, value) => setAnswers(prev => ({ ...prev, [qid]: value }))

  const chiefComplaintQ = useMemo(() => questions.find(q => q.id === 'common-chief-complaint'), [questions])

  const canAdvance = () => {
    if (step === 1) return !!chiefComplaint
    return true
  }

  const handleSubmit = async () => {
    const { data } = await createAssessment({
      chief_complaint: chiefComplaint,
      answers,
      red_flags_triggered: triggeredFlags,
      notes: notes || null,
    })
    setSavedId(data?.id || null)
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
        <ClipboardList size={40} />
      </div>
      <div style={{ fontSize: 22, fontWeight: 600, color: 'var(--color-text)', letterSpacing: '-0.02em', marginBottom: 8 }}>
        {lang === 'bn' ? 'মূল্যায়ন সংরক্ষিত' : 'Assessment saved'}
      </div>
      <div style={{ fontSize: 14, color: 'var(--color-text-muted)', marginBottom: 24, lineHeight: 1.5 }}>
        {triggeredFlags.length > 0
          ? (lang === 'bn'
              ? `${triggeredFlags.length}টি সতর্ক সংকেত — রেফারেল বিবেচনা করুন`
              : `${triggeredFlags.length} red flag${triggeredFlags.length > 1 ? 's' : ''} — consider referral`)
          : (lang === 'bn' ? 'এখন চিকিৎসা পরিকল্পনা তৈরি করুন' : 'Now create a treatment plan')}
      </div>
      <div style={{ width: '100%', maxWidth: 400, display: 'flex', flexDirection: 'column', gap: 10 }}>
        <Button full size="lg" icon={ChevronRight}
          onClick={() => navigate(`/patients/${patientId}/new-plan${savedId ? `?assessment_id=${savedId}` : ''}`)}>
          {lang === 'bn' ? 'প্ল্যান তৈরি করুন' : 'Create treatment plan'}
        </Button>
        <Button full size="md" variant="ghost" onClick={() => navigate(`/patients/${patientId}`)}>
          {lang === 'bn' ? 'পরে' : 'Done'}
        </Button>
      </div>
    </div>
  )

  const stepper = (
    <div style={{ display: 'flex', alignItems: 'center', gap: 4, overflowX: 'auto', paddingBottom: 4 }}>
      {STEP_LABELS.map((l, i) => {
        const idx = i + 1, active = step === idx, finished = step > idx
        return (
          <div key={l.id} style={{ display: 'flex', alignItems: 'center', flex: i < STEP_LABELS.length - 1 ? 1 : 'none', minWidth: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
              <div style={{ width: 22, height: 22, borderRadius: '50%', background: finished || active ? 'var(--color-primary)' : 'var(--color-surface-muted)', color: finished || active ? '#fff' : 'var(--color-text-muted)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 700 }}>
                {finished ? <Check size={11} strokeWidth={2.8} /> : idx}
              </div>
              <span style={{ fontSize: 12, fontWeight: active ? 600 : 500, color: active ? 'var(--color-text)' : 'var(--color-text-muted)', whiteSpace: 'nowrap' }}>{l[lang]}</span>
            </div>
            {i < STEP_LABELS.length - 1 && <div style={{ flex: 1, height: 2, background: finished ? 'var(--color-primary)' : 'var(--color-border)', margin: '0 6px', borderRadius: 1, minWidth: 8 }} />}
          </div>
        )
      })}
    </div>
  )

  const renderQuestionList = (qs) => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      {qs.map(q => (
        <Card key={q.id} padding="md">
          <QuestionRenderer
            question={q}
            value={answers[q.id]}
            onChange={(v) => setAnswer(q.id, v)}
            lang={lang}
          />
        </Card>
      ))}
    </div>
  )

  const stepContent = (
    <>
      {step === 1 && chiefComplaintQ && (
        <Card padding="md">
          <QuestionRenderer
            question={chiefComplaintQ}
            value={chiefComplaint}
            onChange={(v) => setAnswer('common-chief-complaint', v)}
            lang={lang}
          />
        </Card>
      )}

      {step === 2 && renderQuestionList(commonQs)}

      {step === 3 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <Flag size={14} style={{ color: 'var(--color-danger)' }} />
            <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--color-text)' }}>
              {lang === 'bn' ? 'সতর্ক সংকেত যাচাই' : 'Red flag screening'}
            </span>
          </div>
          {renderQuestionList(redFlagQs)}
        </div>
      )}

      {step === 4 && (
        chiefComplaint
          ? (categoryQs.length > 0
              ? renderQuestionList(categoryQs)
              : <Card padding="md"><p style={{ fontSize: 14, color: 'var(--color-text-muted)' }}>{lang === 'bn' ? 'এই বিভাগের জন্য নির্দিষ্ট প্রশ্ন নেই।' : 'No specific questions for this category.'}</p></Card>)
          : <Card padding="md"><p style={{ fontSize: 14, color: 'var(--color-text-muted)' }}>{lang === 'bn' ? 'প্রথমে সমস্যা নির্বাচন করুন।' : 'Pick a chief complaint first.'}</p></Card>
      )}

      {step === 5 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {renderQuestionList(goalsQs)}
          {customQs.length > 0 && (
            <>
              <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: '.04em', marginTop: 4 }}>
                {lang === 'bn' ? 'আপনার নিজস্ব প্রশ্ন' : 'Your custom questions'}
              </div>
              {renderQuestionList(customQs)}
            </>
          )}
          <Card padding="md">
            <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--color-text)', marginBottom: 8 }}>
              {lang === 'bn' ? 'থেরাপিস্টের নোট' : "Therapist's notes"}
            </div>
            <Textarea
              placeholder={lang === 'bn' ? 'অতিরিক্ত পর্যবেক্ষণ…' : 'Any extra observations…'}
              value={notes}
              onChange={e => setNotes(e.target.value)}
            />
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
      <Button
        size="lg" style={{ flex: 1 }}
        icon={step === STEP_LABELS.length ? Check : ChevronRight}
        disabled={!canAdvance()}
        onClick={() => step === STEP_LABELS.length ? handleSubmit() : setStep(step + 1)}
      >
        {step === STEP_LABELS.length ? (lang === 'bn' ? 'মূল্যায়ন সংরক্ষণ' : 'Save assessment') : (lang === 'bn' ? 'পরবর্তী' : 'Next')}
      </Button>
    </div>
  )

  const chiefBadge = chiefComplaint && (
    <Badge variant="primary">
      {(CATEGORIES.find(c => c.id === chiefComplaint) || {})[lang] || chiefComplaint}
    </Badge>
  )

  return (
    <AppShell
      title={lang === 'bn' ? 'নতুন মূল্যায়ন' : 'New assessment'}
      subtitle={patient.name}
      onBack={() => step === 1 ? navigate(`/patients/${patientId}`) : setStep(step - 1)}
      mobileHeader={!isDesktop}
      mobileBottomNav={false}
      contentMaxWidth={900}
    >
      {qLoading && <div style={{ fontSize: 13, color: 'var(--color-text-muted)' }}>{lang === 'bn' ? 'লোড হচ্ছে…' : 'Loading questions…'}</div>}

      <div style={{ marginBottom: 16 }}>
        {stepper}
      </div>

      {chiefComplaint && step > 1 && (
        <div style={{ marginBottom: 14, display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          {chiefBadge}
          <span style={{ fontSize: 12, color: 'var(--color-text-muted)' }}>
            {lang === 'bn' ? 'মূল সমস্যা' : 'Chief complaint'}
          </span>
        </div>
      )}

      {triggeredFlags.length > 0 && (
        <div style={{ marginBottom: 14 }}>
          <RedFlagBanner count={triggeredFlags.length} lang={lang} />
        </div>
      )}

      {stepContent}

      <div style={{ marginTop: 24 }}>
        {navButtons}
      </div>
    </AppShell>
  )
}

export default AssessmentPage
