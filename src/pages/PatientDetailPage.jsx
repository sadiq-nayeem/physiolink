import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Phone, Plus, Edit, Trash2, Share2, ClipboardList, FilePlus, Flag } from 'lucide-react'
import { useAuth } from '../hooks/useAuth'
import { usePatients } from '../hooks/usePatients'
import { useAssessments } from '../hooks/useAssessments'
import { useTheme, toBn, numFmt } from '../hooks/useTheme'
import { CATEGORIES } from '../data/questionBank'
import { useIsDesktop, useIsWide } from '../hooks/useMediaQuery'
import AppShell from '../components/layout/AppShell'
import Card from '../components/ui/Card'
import Button from '../components/ui/Button'
import Modal from '../components/ui/Modal'
import Input from '../components/ui/Input'
import Badge from '../components/ui/Badge'
import Avatar from '../components/ui/Avatar'
import Progress from '../components/ui/Progress'
import Sparkline from '../components/ui/Sparkline'

const TABS = [
  { id: 'plans',       label: { en: 'Treatment plans', bn: 'চিকিৎসা পরিকল্পনা' } },
  { id: 'assessments', label: { en: 'Assessments',     bn: 'মূল্যায়ন' } },
  { id: 'history',     label: { en: 'History',          bn: 'ইতিহাস' } },
]

const PatientDetailPage = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const { isDemo } = useAuth()
  const { patients, updatePatient, deletePatient } = usePatients()
  const { assessments } = useAssessments(id)
  const { lang } = useTheme()
  const isDesktop = useIsDesktop()
  const isWide = useIsWide()
  const [plans, setPlans] = useState([])
  const [tab, setTab] = useState('plans')
  const [showEditModal, setShowEditModal] = useState(false)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [formData, setFormData] = useState({ name: '', phone: '', condition: '' })
  const [isSubmitting, setIsSubmitting] = useState(false)

  const patient = patients.find(p => p.id === id)

  useEffect(() => {
    if (patient) setFormData({ name: patient.name, phone: patient.phone, condition: patient.condition || '' })
    if (id) setPlans(JSON.parse(localStorage.getItem(`demo-plans-${id}`) || '[]'))
  }, [patient, id])

  const handleUpdate = async e => {
    e.preventDefault()
    setIsSubmitting(true)
    await updatePatient(id, formData)
    setShowEditModal(false)
    setIsSubmitting(false)
  }

  const handleDelete = async () => {
    await deletePatient(id)
    navigate('/patients')
  }

  if (!patient) {
    return (
      <div style={{ minHeight: '100vh', background: 'var(--color-bg)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <p style={{ color: 'var(--color-text-muted)' }}>{lang === 'bn' ? 'রোগী পাওয়া যায়নি' : 'Patient not found'}</p>
      </div>
    )
  }

  const painTrend = [5, 6, 5, 4, 4, 3, 3]
  const compliance = 78

  const heroCard = (
    <Card padding={isDesktop ? 'md' : 'md'} style={{ overflow: 'hidden' }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 16 }}>
        <Avatar name={patient.name} size={isDesktop ? 72 : 64} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: isDesktop ? 22 : 20, fontWeight: 600, color: 'var(--color-text)', letterSpacing: '-0.02em' }}>{patient.name}</div>
          <div style={{ fontSize: 13, color: 'var(--color-text-muted)', marginTop: 4, display: 'flex', alignItems: 'center', gap: 6 }}>
            <Phone size={12} /><span>{patient.phone}</span>
          </div>
          {patient.condition && (
            <div style={{ marginTop: 10 }}>
              <Badge variant="primary">{patient.condition}</Badge>
            </div>
          )}
        </div>
        <button onClick={() => setShowEditModal(true)} style={{
          width: 36, height: 36, borderRadius: 10,
          border: '1px solid var(--color-border)', background: 'var(--color-surface)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer',
          color: 'var(--color-text-muted)', outline: 'none',
        }}>
          <Edit size={15} />
        </button>
      </div>
    </Card>
  )

  const painCard = (
    <Card padding="md">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: '.03em' }}>
            {lang === 'bn' ? 'ব্যথার প্রবণতা · ৭ দিন' : 'Pain trend · 7d'}
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 6, marginTop: 6 }}>
            <span style={{ fontSize: 28, fontWeight: 600, color: 'var(--color-text)', fontVariantNumeric: 'tabular-nums' }}>
              {numFmt(lang, painTrend[painTrend.length - 1])}
            </span>
            <span style={{ fontSize: 13, color: 'var(--color-text-muted)' }}>/10</span>
          </div>
        </div>
        <Badge variant="success" dot>−{painTrend[0] - painTrend[painTrend.length - 1]} {lang === 'bn' ? 'পয়েন্ট' : 'pts'}</Badge>
      </div>
      <div style={{ marginTop: 12 }}>
        <Sparkline data={painTrend.map(v => 10 - v)} width={isDesktop ? 600 : 560} height={isDesktop ? 60 : 40} id="pain" />
      </div>
    </Card>
  )

  const tabBar = (
    <div style={{ display: 'inline-flex', padding: 3, background: 'var(--color-surface-muted)', borderRadius: 10 }}>
      {TABS.map(t => (
        <button key={t.id} onClick={() => setTab(t.id)} style={{
          height: 34, padding: '0 14px', fontSize: 13, fontWeight: 600,
          background: tab === t.id ? 'var(--color-surface)' : 'transparent',
          color: tab === t.id ? 'var(--color-text)' : 'var(--color-text-muted)',
          border: 'none', borderRadius: 8, cursor: 'pointer',
          boxShadow: tab === t.id ? 'var(--shadow-sm)' : 'none',
          transition: 'background 0.15s', outline: 'none',
        }}>{t.label[lang]}</button>
      ))}
    </div>
  )

  const plansList = (
    <>
      {tab === 'plans' && (
        plans.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px 0', color: 'var(--color-text-muted)', fontSize: 14 }}>
            {lang === 'bn' ? 'কোনো প্ল্যান নেই' : 'No treatment plans yet'}
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: isDesktop && !isWide ? '1fr 1fr' : '1fr', gap: 10 }}>
            {plans.map((pl, i) => (
              <Card key={pl.id || i} padding="md" onClick={() => navigate(`/plans/${pl.share_token}`)}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--color-text)', letterSpacing: '-0.01em' }}>
                      {new Date(pl.created_at).toLocaleDateString(lang === 'bn' ? 'bn-BD' : 'en-US', { month: 'short', day: 'numeric' })}
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--color-text-muted)', marginTop: 3 }}>
                      {lang === 'bn' ? `${toBn(pl.exercises?.length || 0)}টি ব্যায়াম` : `${pl.exercises?.length || 0} exercises`}
                    </div>
                  </div>
                  <Share2 size={16} style={{ color: 'var(--color-text-muted)' }} />
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div style={{ flex: 1 }}><Progress value={compliance} height={6} /></div>
                  <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--color-text)', minWidth: 34 }}>{numFmt(lang, compliance)}%</span>
                </div>
              </Card>
            ))}
          </div>
        )
      )}
      {tab === 'assessments' && (
        assessments.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px 0', color: 'var(--color-text-muted)', fontSize: 14 }}>
            {lang === 'bn' ? 'কোনো মূল্যায়ন নেই' : 'No assessments yet'}
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: isDesktop && !isWide ? '1fr 1fr' : '1fr', gap: 10 }}>
            {assessments.map(a => {
              const cat = CATEGORIES.find(c => c.id === a.chief_complaint)
              const flagCount = (a.red_flags_triggered || []).length
              return (
                <Card key={a.id} padding="md">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--color-text)', letterSpacing: '-0.01em' }}>
                        {new Date(a.created_at).toLocaleDateString(lang === 'bn' ? 'bn-BD' : 'en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                      </div>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 8 }}>
                        {cat && <Badge variant="primary">{cat[lang]}</Badge>}
                        {flagCount > 0 && (
                          <Badge variant="danger" dot>
                            <Flag size={10} style={{ marginRight: 4 }} />
                            {lang === 'bn' ? `${flagCount}টি সতর্কতা` : `${flagCount} red flag${flagCount > 1 ? 's' : ''}`}
                          </Badge>
                        )}
                      </div>
                    </div>
                    <ClipboardList size={16} style={{ color: 'var(--color-text-muted)', flexShrink: 0 }} />
                  </div>
                  {a.notes && (
                    <div style={{ fontSize: 12, color: 'var(--color-text-muted)', marginTop: 10, lineHeight: 1.5, paddingTop: 10, borderTop: '1px solid var(--color-border)' }}>
                      {a.notes}
                    </div>
                  )}
                  <div style={{ marginTop: 10 }}>
                    <Button
                      size="sm"
                      variant="outline"
                      icon={FilePlus}
                      onClick={() => navigate(`/patients/${id}/new-plan?assessment_id=${a.id}`)}
                    >
                      {lang === 'bn' ? 'এই মূল্যায়ন থেকে প্ল্যান' : 'Create plan from this'}
                    </Button>
                  </div>
                </Card>
              )
            })}
          </div>
        )
      )}
      {tab === 'history' && (
        <div style={{ textAlign: 'center', padding: '40px 0', color: 'var(--color-text-muted)', fontSize: 13 }}>
          {lang === 'bn' ? 'শীঘ্রই আসছে…' : 'Session history — coming soon'}
        </div>
      )}
    </>
  )

  const newAssessmentBtn = (
    <div style={{ display: 'flex', gap: 10 }}>
      <Button full size="lg" icon={Plus} onClick={() => navigate(`/assessment/${id}`)}>
        {lang === 'bn' ? 'নতুন মূল্যায়ন' : 'New assessment'}
      </Button>
      <Button size="lg" variant="outline" icon={FilePlus} onClick={() => navigate(`/patients/${id}/new-plan`)}>
        {lang === 'bn' ? 'দ্রুত প্ল্যান' : 'Quick plan'}
      </Button>
    </div>
  )

  const dangerBtn = (
    <Button variant="danger" full icon={Trash2} onClick={() => setShowDeleteModal(true)}>
      {lang === 'bn' ? 'রোগী মুছুন' : 'Delete patient'}
    </Button>
  )

  return (
    <AppShell
      title={isDesktop ? patient.name : undefined}
      subtitle={isDesktop ? (patient.condition || patient.phone) : undefined}
      onBack={() => navigate('/patients')}
      headerRight={isDesktop ? (
        <div style={{ display: 'flex', gap: 8 }}>
          <Button size="md" variant="outline" icon={FilePlus} onClick={() => navigate(`/patients/${id}/new-plan`)}>
            {lang === 'bn' ? 'দ্রুত প্ল্যান' : 'Quick plan'}
          </Button>
          <Button size="md" icon={Plus} onClick={() => navigate(`/assessment/${id}`)}>
            {lang === 'bn' ? 'নতুন মূল্যায়ন' : 'New assessment'}
          </Button>
        </div>
      ) : null}
      mobileHeader={!isDesktop}
    >
      {/* Mobile keeps original hero block; desktop uses split */}
      {!isDesktop ? (
        <div>
          <div style={{ marginBottom: 16, padding: '8px 0 18px', background: `linear-gradient(180deg, var(--color-primary-soft) 0%, var(--color-bg) 100%)`, marginLeft: -18, marginRight: -18, paddingLeft: 18, paddingRight: 18 }}>
            {heroCard}
            <div style={{ marginTop: 14 }}>{painCard}</div>
          </div>
          <div style={{ marginBottom: 14 }}>{tabBar}</div>
          {plansList}
          <div style={{ marginTop: 24, position: 'sticky', bottom: 88, paddingBottom: 4 }}>
            {newAssessmentBtn}
          </div>
          <div style={{ marginTop: 24, paddingTop: 20, borderTop: '1px solid var(--color-border)' }}>
            {dangerBtn}
          </div>
        </div>
      ) : (
        <div style={{
          display: 'grid',
          gridTemplateColumns: isWide ? '1fr 1.5fr' : '1fr',
          gap: 20,
        }}>
          {/* Left col — patient info */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {heroCard}
            {painCard}
            <Card padding="md">
              <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: '.04em', marginBottom: 10 }}>
                {lang === 'bn' ? 'বিপজ্জনক অঞ্চল' : 'Danger zone'}
              </div>
              {dangerBtn}
            </Card>
          </div>

          {/* Right col — plans */}
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              {tabBar}
            </div>
            {plansList}
          </div>
        </div>
      )}

      <Modal isOpen={showEditModal} onClose={() => setShowEditModal(false)} title={lang === 'bn' ? 'রোগী সম্পাদনা' : 'Edit Patient'} size="md">
        <form onSubmit={handleUpdate} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <Input label={lang === 'bn' ? 'পুরো নাম' : 'Full Name'} value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} required />
          <Input label={lang === 'bn' ? 'ফোন নম্বর' : 'Phone'} value={formData.phone} onChange={e => setFormData({ ...formData, phone: e.target.value })} required />
          <Input label={lang === 'bn' ? 'রোগের বিবরণ' : 'Condition'} value={formData.condition} onChange={e => setFormData({ ...formData, condition: e.target.value })} />
          <Button full type="submit" isLoading={isSubmitting}>{lang === 'bn' ? 'আপডেট করুন' : 'Update'}</Button>
        </form>
      </Modal>

      <Modal isOpen={showDeleteModal} onClose={() => setShowDeleteModal(false)} title={lang === 'bn' ? 'নিশ্চিত করুন' : 'Confirm Delete'} size="sm">
        <p style={{ fontSize: 14, color: 'var(--color-text-muted)', marginBottom: 20 }}>
          {lang === 'bn' ? `${patient.name} কে মুছে ফেলবেন?` : `Delete ${patient.name}? This cannot be undone.`}
        </p>
        <div style={{ display: 'flex', gap: 10 }}>
          <Button variant="outline" full onClick={() => setShowDeleteModal(false)}>{lang === 'bn' ? 'বাতিল' : 'Cancel'}</Button>
          <Button variant="danger" full onClick={handleDelete}>{lang === 'bn' ? 'মুছুন' : 'Delete'}</Button>
        </div>
      </Modal>
    </AppShell>
  )
}

export default PatientDetailPage
