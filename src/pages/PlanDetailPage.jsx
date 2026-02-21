import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Share2, Copy, Check, Phone, Calendar } from 'lucide-react'
import { supabase } from '../lib/supabase'
import Header from '../components/layout/Header'
import Card from '../components/ui/Card'
import Button from '../components/ui/Button'
import Modal from '../components/ui/Modal'

const PlanDetailPage = () => {
  const { shareToken } = useParams()
  const navigate = useNavigate()
  const [plan, setPlan] = useState(null)
  const [patient, setPatient] = useState(null)
  const [loading, setLoading] = useState(true)
  const [showShareModal, setShowShareModal] = useState(false)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    fetchPlan()
  }, [shareToken])

  const fetchPlan = async () => {
    const { data, error } = await supabase
      .from('treatment_plans')
      .select('*')
      .eq('share_token', shareToken)
      .single()

    if (data) {
      setPlan(data)
      fetchPatient(data.patient_id)
    }
    setLoading(false)
  }

  const fetchPatient = async (patientId) => {
    const { data } = await supabase
      .from('patients')
      .select('*')
      .eq('id', patientId)
      .single()

    setPatient(data)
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
    if (level <= 3) return { text: 'Mild', color: 'text-green-500' }
    if (level <= 6) return { text: 'Moderate', color: 'text-amber-500' }
    return { text: 'Severe', color: 'text-red-500' }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background-light flex items-center justify-center">
        <p className="text-slate-500">Loading...</p>
      </div>
    )
  }

  if (!plan) {
    return (
      <div className="min-h-screen bg-background-light flex flex-col items-center justify-center px-4">
        <p className="text-slate-500 mb-4">Plan not found</p>
        <Button onClick={() => navigate('/')}>Go Home</Button>
      </div>
    )
  }

  const painInfo = formatPainLevel(plan.assessment_data?.pain_level || 5)

  return (
    <div className="min-h-screen bg-background-light pb-24">
      <Header>
        <button
          onClick={() => navigate(`/patients/${plan.patient_id}`)}
          className="p-2 -ml-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500"
        >
          <ArrowLeft size={24} />
        </button>
      </Header>

      <main className="max-w-mobile mx-auto px-4 pt-4 space-y-6">
        {/* Patient Info */}
        {patient && (
          <Card>
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-xl">
                {patient.name.charAt(0).toUpperCase()}
              </div>
              <div>
                <h2 className="text-xl font-bold text-slate-900 dark:text-white">{patient.name}</h2>
                <div className="flex items-center gap-1 text-sm text-slate-500 dark:text-slate-400 mt-1">
                  <Phone size={14} />
                  <span>{patient.phone}</span>
                </div>
              </div>
            </div>
          </Card>
        )}

        {/* Assessment Summary */}
        <Card>
          <h3 className="font-semibold text-slate-900 dark:text-white mb-4">Assessment Summary</h3>
          <div className="grid grid-cols-2 gap-4">
            <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-lg">
              <p className="text-xs text-slate-500 dark:text-slate-400">Pain Level</p>
              <p className={`text-lg font-bold ${painInfo.color}`}>
                {plan.assessment_data?.pain_level || 5}/10 {painInfo.text}
              </p>
            </div>
            <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-lg">
              <p className="text-xs text-slate-500 dark:text-slate-400">Mobility</p>
              <p className="text-lg font-bold text-slate-900 dark:text-white capitalize">
                {plan.assessment_data?.mobility || 'N/A'}
              </p>
            </div>
          </div>

          {plan.assessment_data?.primary_goal && (
            <div className="mt-4 p-3 bg-primary/5 rounded-lg">
              <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">Primary Goal</p>
              <p className="text-sm font-medium text-slate-900 dark:text-white">
                {plan.assessment_data.primary_goal}
              </p>
            </div>
          )}

          {plan.assessment_data?.red_flags?.length > 0 && (
            <div className="mt-4">
              <p className="text-xs text-slate-500 dark:text-slate-400 mb-2">Red Flags</p>
              <div className="flex flex-wrap gap-2">
                {plan.assessment_data.red_flags.map(flag => (
                  <span key={flag} className="px-2 py-1 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 text-xs rounded-full capitalize">
                    {flag.replace('_', ' ')}
                  </span>
                ))}
              </div>
            </div>
          )}

          {plan.assessment_data?.clinical_notes && (
            <div className="mt-4">
              <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">Clinical Notes</p>
              <p className="text-sm text-slate-700 dark:text-slate-300 whitespace-pre-wrap">
                {plan.assessment_data.clinical_notes}
              </p>
            </div>
          )}

          <div className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center gap-2 text-xs text-slate-500">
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
          <h3 className="font-semibold text-slate-900 dark:text-white mb-3">
            Exercises ({plan.exercises?.length || 0})
          </h3>
          <div className="space-y-3">
            {plan.exercises?.map((exercise, index) => (
              <Card key={index} padding="sm">
                <div className="flex items-center gap-3">
                  <span className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-sm">
                    {index + 1}
                  </span>
                  <div className="flex-1">
                    <p className="font-medium text-slate-900 dark:text-white">{exercise.title}</p>
                    <div className="flex gap-3 mt-1">
                      <span className="text-xs text-slate-500">
                        {exercise.sets} sets × {exercise.reps} reps
                      </span>
                    </div>
                  </div>
                  {exercise.youtube_url && (
                    <span className="text-xs text-primary flex items-center gap-1">
                      Video attached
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
          <p className="text-slate-600 dark:text-slate-300 text-sm">
            Share this plan with your patient via WhatsApp. They can view their exercises and track progress without logging in.
          </p>

          <Button
            onClick={shareToWhatsApp}
            className="w-full"
            style={{ backgroundColor: '#25D366' }}
          >
            <Share2 size={20} className="mr-2" />
            Share via WhatsApp
          </Button>

          <div className="relative">
            <input
              type="text"
              readOnly
              value={`${window.location.origin}/view/${shareToken}`}
              className="w-full h-12 px-4 pr-24 bg-slate-100 dark:bg-slate-800 rounded-lg text-sm text-slate-600 dark:text-slate-400"
            />
            <button
              onClick={copyLink}
              className="absolute right-2 top-1/2 -translate-y-1/2 px-3 h-8 bg-primary text-white rounded-lg text-sm font-medium hover:bg-blue-600 transition-colors flex items-center gap-1"
            >
              {copied ? <Check size={14} /> : <Copy size={14} />}
              {copied ? 'Copied!' : 'Copy'}
            </button>
          </div>

          <div className="p-3 bg-amber-50 dark:bg-amber-900/20 rounded-lg">
            <p className="text-xs text-amber-700 dark:text-amber-400">
              The patient will receive a link where they can view exercises and mark them as complete. No login required.
            </p>
          </div>
        </div>
      </Modal>
    </div>
  )
}

export default PlanDetailPage
