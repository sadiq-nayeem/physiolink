import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Phone, FileText, Share2, Plus, Edit, Trash2 } from 'lucide-react'
import { supabase } from '../lib/supabase'
import Header from '../components/layout/Header'
import Card from '../components/ui/Card'
import Button from '../components/ui/Button'
import Modal from '../components/ui/Modal'
import Input from '../components/ui/Input'

const PatientDetailPage = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const [patient, setPatient] = useState(null)
  const [plans, setPlans] = useState([])
  const [loading, setLoading] = useState(true)
  const [showEditModal, setShowEditModal] = useState(false)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [formData, setFormData] = useState({ name: '', phone: '', condition: '' })
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    fetchPatient()
    fetchPlans()
  }, [id])

  const fetchPatient = async () => {
    const { data, error } = await supabase
      .from('patients')
      .select('*')
      .eq('id', id)
      .single()

    if (data) {
      setPatient(data)
      setFormData({ name: data.name, phone: data.phone, condition: data.condition || '' })
    }
    setLoading(false)
  }

  const fetchPlans = async () => {
    const { data } = await supabase
      .from('treatment_plans')
      .select('*')
      .eq('patient_id', id)
      .order('created_at', { ascending: false })

    setPlans(data || [])
  }

  const handleUpdate = async (e) => {
    e.preventDefault()
    setIsSubmitting(true)

    const { data, error } = await supabase
      .from('patients')
      .update(formData)
      .eq('id', id)
      .select()
      .single()

    if (data) {
      setPatient(data)
      setShowEditModal(false)
    }
    setIsSubmitting(false)
  }

  const handleDelete = async () => {
    const { error } = await supabase
      .from('patients')
      .delete()
      .eq('id', id)

    if (!error) {
      navigate('/patients')
    }
  }

  const handleCreatePlan = () => {
    navigate(`/assessment/${id}`)
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background-light flex items-center justify-center">
        <p className="text-slate-500">Loading...</p>
      </div>
    )
  }

  if (!patient) {
    return (
      <div className="min-h-screen bg-background-light flex flex-col items-center justify-center px-4">
        <p className="text-slate-500 mb-4">Patient not found</p>
        <Button onClick={() => navigate('/patients')}>Go Back</Button>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background-light pb-24">
      <Header>
        <button
          onClick={() => navigate('/patients')}
          className="p-2 -ml-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500"
        >
          <ArrowLeft size={24} />
        </button>
      </Header>

      <main className="max-w-mobile mx-auto px-4 pt-4 space-y-6">
        {/* Patient Info Card */}
        <Card>
          <div className="flex items-start justify-between mb-4">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-2xl">
                {patient.name.charAt(0).toUpperCase()}
              </div>
              <div>
                <h2 className="text-xl font-bold text-slate-900 dark:text-white">{patient.name}</h2>
                <div className="flex items-center gap-1 text-slate-500 dark:text-slate-400 mt-1">
                  <Phone size={16} />
                  <span>{patient.phone}</span>
                </div>
              </div>
            </div>
            <button
              onClick={() => setShowEditModal(true)}
              className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400"
            >
              <Edit size={20} />
            </button>
          </div>

          {patient.condition && (
            <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-lg">
              <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">Condition</p>
              <p className="text-sm font-medium text-slate-900 dark:text-white">{patient.condition}</p>
            </div>
          )}

          <div className="flex gap-3 mt-4">
            <Button
              variant="ghost"
              className="flex-1 text-red-500 hover:bg-red-50 hover:text-red-600"
              onClick={() => setShowDeleteModal(true)}
            >
              <Trash2 size={18} className="mr-2" />
              Delete
            </Button>
            <Button
              className="flex-1"
              onClick={handleCreatePlan}
            >
              <Plus size={18} className="mr-2" />
              New Plan
            </Button>
          </div>
        </Card>

        {/* Treatment Plans */}
        <section>
          <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-3">Treatment Plans</h3>
          {plans.length === 0 ? (
            <Card>
              <div className="text-center py-8">
                <FileText className="mx-auto text-slate-300 mb-3" size={48} />
                <p className="text-slate-500 mb-4">No treatment plans yet</p>
                <Button onClick={handleCreatePlan}>
                  <Plus size={18} className="mr-2" />
                  Create First Plan
                </Button>
              </div>
            </Card>
          ) : (
            <div className="space-y-3">
              {plans.map((plan) => (
                <Card
                  key={plan.id}
                  onClick={() => navigate(`/plans/${plan.share_token}`)}
                  className="flex items-center gap-4"
                >
                  <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
                    <FileText size={24} />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm text-slate-500 dark:text-slate-400">
                      {new Date(plan.created_at).toLocaleDateString('en-BD', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric'
                      })}
                    </p>
                    <p className="font-semibold text-slate-900 dark:text-white">
                      {plan.exercises?.length || 0} Exercises
                    </p>
                  </div>
                  <Share2 className="text-slate-400" size={20} />
                </Card>
              ))}
            </div>
          )}
        </section>
      </main>

      {/* Edit Modal */}
      <Modal
        isOpen={showEditModal}
        onClose={() => setShowEditModal(false)}
        title="Edit Patient"
      >
        <form onSubmit={handleUpdate} className="flex flex-col gap-4">
          <Input
            label="Patient Name"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            required
          />
          <Input
            label="Phone Number"
            type="tel"
            value={formData.phone}
            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
            required
          />
          <Input
            label="Condition"
            value={formData.condition}
            onChange={(e) => setFormData({ ...formData, condition: e.target.value })}
          />
          <div className="flex gap-3 mt-4">
            <Button
              type="button"
              variant="ghost"
              className="flex-1"
              onClick={() => setShowEditModal(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              className="flex-1"
              isLoading={isSubmitting}
            >
              Save Changes
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete Modal */}
      <Modal
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        title="Delete Patient?"
        size="sm"
      >
        <div className="flex flex-col gap-4">
          <p className="text-slate-600 dark:text-slate-300">
            Are you sure you want to delete <strong>{patient.name}</strong>? This will also delete all treatment plans.
          </p>
          <div className="flex gap-3">
            <Button
              variant="ghost"
              className="flex-1"
              onClick={() => setShowDeleteModal(false)}
            >
              Cancel
            </Button>
            <Button
              variant="danger"
              className="flex-1"
              onClick={handleDelete}
            >
              Delete
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}

export default PatientDetailPage
