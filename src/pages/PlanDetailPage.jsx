import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Share2, Copy, Check, Phone, Calendar } from 'lucide-react'
import { useAuth } from '../hooks/useAuth'
import { usePatients } from '../hooks/usePatients'
import Header from '../components/layout/Header'
import BottomNav from '../components/layout/BottomNav'
import Card from '../components/ui/Card'
import Button from '../components/ui/Button'
import Modal from '../components/ui/Modal'

const PlanDetailPage = () => {
  const { shareToken } = useParams()
  const navigate = useNavigate()
  const { isDemo } = useAuth()
  const { patients } = usePatients()

  const [plan, setPlan] = useState(null)
  const [patient, setPatient] = useState(null)
  const [loading, setLoading] = useState(true)
  const [showShareModal, setShowShareModal] = useState(false)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    fetchPlan()
  }, [shareToken])

  const fetchPlan = async () => {
    if (isDemo) {
      // Demo mode - load from localStorage
      const demoPlan = localStorage.getItem(`demo-plan-${shareToken}`)
      if (demoPlan) {
        const parsedPlan = JSON.parse(demoPlan)
        setPlan(parsedPlan)
        // Find patient from patients list
        const foundPatient = patients.find(p => p.id === parsedPlan.patient_id)
        setPatient(foundPatient || null)
      }
      setLoading(false)
    } else {
      // Real mode - fetch from Supabase
      try {
        const { data, error } = await supabase
          .from('treatment_plans')
          .select('*')
          .eq('share_token', shareToken)
          .single()

        if (data) {
          setPlan(data)
          // Fetch patient
          const { data: patientData } = await supabase
            .from('patients')
            .select('*')
            .eq('id', data.patient_id)
            .single()

          setPatient(patientData)
        }
      } catch (err) {
        console.error('Error fetching plan:', err)
      }
      setLoading(false)
    }
  }

  const shareToWhatsApp = () => {
    const planUrl = `${window.location.origin}/view/${shareToken}`
    const message = `আসসালামু আলাইকুম। আপনার ফিজিওথেরাপি ব্যায়াম পরিকল্পনা এখানে: ${planUrl}`
    const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(message)}`
    window.open(whatsappUrl, '_blank')
  }

  const copyLink = () => {
    const planUrl = `${window.location.origin}/view/${shareToken}`
    navigator.clipboard.writeText(planUrl)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const formatPainLevel = (level) => {
    if (level <= 3) return { text: 'Mild', color: '#22c55e' }
    if (level <= 6) return { text: 'Moderate', color: '#f59e0b' }
    return { text: 'Severe', color: '#ef4444' }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: '#f5f7f8' }}>
        <p className="text-slate-500">Loading...</p>
      </div>
    )
  }

  if (!plan) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center px-4" style={{ backgroundColor: '#f5f7f8' }}>
        <p className="text-slate-500 mb-4">Plan not found</p>
        <Button onClick={() => navigate('/')}>Go Home</Button>
      </div>
    )
  }

  const painInfo = formatPainLevel(plan.assessment_data?.pain_level || 5)

  return (
    <div className="min-h-screen pb-24" style={{ backgroundColor: '#f5f7f8' }}>
      <Header>
        <button
          onClick={() => navigate(`/patients/${plan.patient_id}`)}
          className="p-2 -ml-2 rounded-lg hover:bg-slate-100 text-slate-500"
        >
          <ArrowLeft size={24} />
        </button>
      </Header>

      <main className="max-w-mobile mx-auto px-4 pt-4 space-y-6">
        {/* Patient Info */}
        {patient && (
          <Card>
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-full flex items-center justify-center text-white font-bold text-xl" style={{ backgroundColor: '#0d7ff2' }}>
                {patient.name.charAt(0).toUpperCase()}
              </div>
              <div>
                <h2 className="text-xl font-bold" style={{ color: '#0f172a' }}>{patient.name}</h2>
                <div className="flex items-center gap-1 text-slate-500">
                  <Phone size={14} />
                  <span>{patient.phone}</span>
                </div>
              </div>
            </div>
          </Card>
        )}

        {/* Assessment Summary */}
        <Card>
          <h3 className="font-semibold mb-4" style={{ color: '#0f172a' }}>Assessment Summary</h3>
          <div className="grid grid-cols-2 gap-4">
            <div className="p-3 bg-slate-50 rounded-lg">
              <p className="text-xs text-slate-500">Pain Level</p>
              <p className="text-lg font-bold" style={{ color: painInfo.color }}>
                {plan.assessment_data?.pain_level || 5}/10 {painInfo.text}
              </p>
            </div>
            <div className="p-3 bg-slate-50 rounded-lg">
              <p className="text-xs text-slate-500">Mobility</p>
              <p className="text-lg font-bold" style={{ color: '#0f172a' }}>
                {(plan.assessment_data?.mobility || 'N/A').charAt(0).toUpperCase() + (plan.assessment_data?.mobility || 'N/A').slice(1)}
              </p>
            </div>
          </div>

          {plan.assessment_data?.primary_goal && (
            <div className="mt-4 p-3 rounded-lg" style={{ backgroundColor: '#0d7ff2', color: 'white' }}>
              <p className="text-xs opacity-80 mb-1">Primary Goal</p>
              <p className="text-sm font-medium">{plan.assessment_data.primary_goal}</p>
            </div>
          )}

          {plan.assessment_data?.red_flags?.length > 0 && (
            <div className="mt-4">
              <p className="text-xs text-slate-500 mb-2">Red Flags</p>
              <div className="flex flex-wrap gap-2">
                {plan.assessment_data.red_flags.map(flag => (
                  <span key={flag} className="px-2 py-1 bg-red-50 text-red-600 text-xs rounded-full">
                    {flag.replace('_', ' ')}
                  </span>
                ))}
              </div>
            </div>
          )}

          {plan.assessment_data?.clinical_notes && (
            <div className="mt-4">
              <p className="text-xs text-slate-500 mb-1">Clinical Notes</p>
              <p className="text-sm text-slate-700">{plan.assessment_data.clinical_notes}</p>
            </div>
          )}

          <div className="mt-4 pt-4 border-t border-slate-200 flex items-center gap-2 text-xs text-slate-500">
            <Calendar size={14} />
            Created {new Date(plan.created_at).toLocaleDateString('en-BD', {
              day: 'numeric',
              month: 'short',
              year: 'numeric'
            })}
          </div>
        </Card>

        {/* Exercises */}
        <div>
          <h3 className="font-semibold mb-3" style={{ color: '#0f172a' }}>
            Exercises ({plan.exercises?.length || 0})
          </h3>
          <div className="space-y-3">
            {plan.exercises?.map((exercise, index) => (
              <Card key={index} padding="sm">
                <div className="flex items-center gap-3">
                  <span className="w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-bold" style={{ backgroundColor: '#0d7ff2' }}>
                    {index + 1}
                  </span>
                  <div className="flex-1">
                    <p className="font-medium" style={{ color: '#0f172a' }}>{exercise.title}</p>
                    <div className="flex gap-3 mt-1">
                      <span className="text-xs text-slate-500">
                        {exercise.sets} sets × {exercise.reps} reps
                      </span>
                    </div>
                  </div>
                  {exercise.youtube_url && (
                    <span className="text-xs flex items-center gap-1" style={{ color: '#0d7ff2' }}>
                      Video
                    </span>
                  )}
                </div>
              </Card>
            ))}
          </div>
        </div>

        {/* Share Button */}
        <Button
          className="w-full"
          onClick={() => setShowShareModal(true)}
        >
          <Share2 size={20} className="mr-2" />
          Share with Patient
        </Button>
      </main>

      {/* Share Modal */}
      <Modal
        isOpen={showShareModal}
        onClose={() => setShowShareModal(false)}
        title="Share Treatment Plan"
      >
        <div className="flex flex-col gap-4">
          <p className="text-slate-600 text-sm">
            Share this plan with your patient via WhatsApp. They can view their exercises and track progress without logging in.
          </p>

          <Button
            onClick={shareToWhatsApp}
            className="w-full"
            style={{ backgroundColor: '#25D366', color: 'white' }}
          >
            <Share2 size={20} className="mr-2" />
            Share via WhatsApp
          </Button>

          <div className="relative">
            <input
              type="text"
              readOnly
              value={`${window.location.origin}/view/${shareToken}`}
              className="w-full h-12 px-4 pr-24 bg-slate-100 rounded-lg text-sm text-slate-600"
            />
            <button
              onClick={copyLink}
              className="absolute right-2 top-1/2 -translate-y-1/2 px-3 h-8 bg-white text-slate-600 rounded-lg text-sm font-medium border border-slate-200 hover:bg-slate-50 flex items-center gap-1"
            >
              {copied ? <Check size={14} /> : <Copy size={14} />}
              {copied ? 'Copied!' : 'Copy'}
            </button>
          </div>

          {isDemo && (
            <div className="p-3 bg-purple-50 rounded-lg">
              <p className="text-xs text-purple-700">
                Demo Mode: The public link will only work in this browser. Data is stored locally.
              </p>
            </div>
          )}
        </div>
      </Modal>

      <BottomNav />
    </div>
  )
}

export default PlanDetailPage
