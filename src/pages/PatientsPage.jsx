import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, Plus, Phone, MoreVertical, Users } from 'lucide-react'
import { usePatients } from '../hooks/usePatients'
import Header from '../components/layout/Header'
import BottomNav from '../components/layout/BottomNav'
import Modal from '../components/ui/Modal'
import Button from '../components/ui/Button'
import Input from '../components/ui/Input'
import Card from '../components/ui/Card'

const PatientsPage = () => {
  const navigate = useNavigate()
  const { patients, loading, addPatient, deletePatient } = usePatients()
  const [search, setSearch] = useState('')
  const [showAddModal, setShowAddModal] = useState(false)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [selectedPatient, setSelectedPatient] = useState(null)
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    condition: '',
  })
  const [isSubmitting, setIsSubmitting] = useState(false)

  const filteredPatients = patients.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.phone.includes(search)
  )

  const handleAddPatient = async (e) => {
    e.preventDefault()
    setIsSubmitting(true)

    const { error } = await addPatient(formData)

    if (error) {
      alert('Error adding patient: ' + error)
    } else {
      setShowAddModal(false)
      setFormData({ name: '', phone: '', condition: '' })
    }

    setIsSubmitting(false)
  }

  const handleDeleteConfirm = async () => {
    if (selectedPatient) {
      const { error } = await deletePatient(selectedPatient.id)
      if (error) {
        alert('Error deleting patient: ' + error)
      } else {
        setShowDeleteModal(false)
        setSelectedPatient(null)
      }
    }
  }

  return (
    <div className="min-h-screen bg-background-light pb-24">
      <Header title="Patients" />

      <main className="max-w-mobile mx-auto px-4 pt-6 space-y-4">
        {/* Search Bar */}
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
          <input
            type="text"
            placeholder="Search patients..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full h-12 pl-12 pr-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-base focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
          />
        </div>

        {/* Add Patient Button */}
        <Button
          onClick={() => setShowAddModal(true)}
          className="w-full"
        >
          <Plus size={20} className="mr-2" />
          Add New Patient
        </Button>

        {/* Patients List */}
        {loading ? (
          <div className="text-center py-12 text-slate-500">
            Loading patients...
          </div>
        ) : filteredPatients.length === 0 ? (
          <div className="text-center py-12">
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
              <Users className="text-slate-400" size={32} />
            </div>
            <p className="text-slate-500">
              {search ? 'No patients found' : 'No patients yet. Add your first patient!'}
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredPatients.map((patient) => (
              <div
                key={patient.id}
                onClick={() => navigate(`/patients/${patient.id}`)}
                className="flex items-center gap-4 p-4 bg-white rounded-xl border border-slate-200 shadow-sm hover:border-primary/50 hover:shadow-md transition-all cursor-pointer text-left"
              >
                <div className="w-14 h-14 rounded-full flex items-center justify-center font-bold text-xl shrink-0" style={{ backgroundColor: '#0d7ff2', color: 'white' }}>
                  {patient.name.charAt(0).toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-slate-900 truncate">
                    {patient.name}
                  </h3>
                  <div className="flex items-center gap-1 text-sm text-slate-500">
                    <Phone size={14} />
                    <span>{patient.phone}</span>
                  </div>
                  {patient.condition && (
                    <p className="text-xs text-slate-400 mt-1 truncate">{patient.condition}</p>
                  )}
                </div>
                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    setSelectedPatient(patient)
                    setShowDeleteModal(true)
                  }}
                  className="p-2 rounded-full hover:bg-red-50 text-slate-400 hover:text-red-500 transition-colors shrink-0"
                >
                  <MoreVertical size={20} />
                </button>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Add Patient Modal */}
      <Modal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        title="Add New Patient"
      >
        <form onSubmit={handleAddPatient} className="flex flex-col gap-4">
          <Input
            label="Patient Name"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            placeholder="e.g. Rahim Ahmed"
            required
          />
          <Input
            label="Phone Number"
            type="tel"
            value={formData.phone}
            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
            placeholder="e.g. 01712345678"
            required
          />
          <Input
            label="Condition (Optional)"
            value={formData.condition}
            onChange={(e) => setFormData({ ...formData, condition: e.target.value })}
            placeholder="e.g. Back pain, Post-surgery"
          />
          <div className="flex gap-3 mt-4">
            <Button
              type="button"
              variant="ghost"
              className="flex-1"
              onClick={() => setShowAddModal(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              className="flex-1"
              isLoading={isSubmitting}
            >
              Add Patient
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        title="Delete Patient?"
        size="sm"
      >
        <div className="flex flex-col gap-4">
          <p className="text-slate-600 dark:text-slate-300">
            Are you sure you want to delete <strong>{selectedPatient?.name}</strong>? This action cannot be undone.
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
              onClick={handleDeleteConfirm}
            >
              Delete
            </Button>
          </div>
        </div>
      </Modal>

      <BottomNav />
    </div>
  )
}

export default PatientsPage
