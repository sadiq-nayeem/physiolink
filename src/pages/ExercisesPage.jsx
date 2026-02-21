import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, Plus, Play, Edit, Trash2, Youtube, Dumbbell } from 'lucide-react'
import { useExercises } from '../hooks/useExercises'
import Header from '../components/layout/Header'
import BottomNav from '../components/layout/BottomNav'
import Modal from '../components/ui/Modal'
import Button from '../components/ui/Button'
import Input from '../components/ui/Input'
import Textarea from '../components/ui/Textarea'
import Card from '../components/ui/Card'

const ExercisesPage = () => {
  const navigate = useNavigate()
  const { exercises, loading, addExercise, updateExercise, deleteExercise, getYoutubeId } = useExercises()
  const [search, setSearch] = useState('')
  const [showAddModal, setShowAddModal] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [selectedExercise, setSelectedExercise] = useState(null)
  const [formData, setFormData] = useState({
    title: '',
    youtube_url: '',
    description: '',
    default_sets: 3,
    default_reps: 10,
  })
  const [isSubmitting, setIsSubmitting] = useState(false)

  const resetForm = () => {
    setFormData({
      title: '',
      youtube_url: '',
      description: '',
      default_sets: 3,
      default_reps: 10,
    })
  }

  const handleAddExercise = async (e) => {
    e.preventDefault()
    setIsSubmitting(true)

    const { error } = await addExercise(formData)

    if (error) {
      alert('Error adding exercise: ' + error)
    } else {
      setShowAddModal(false)
      resetForm()
    }

    setIsSubmitting(false)
  }

  const handleEditClick = (exercise) => {
    setSelectedExercise(exercise)
    setFormData({
      title: exercise.title,
      youtube_url: exercise.youtube_url || '',
      description: exercise.description || '',
      default_sets: exercise.default_sets,
      default_reps: exercise.default_reps,
    })
    setShowEditModal(true)
  }

  const handleUpdateExercise = async (e) => {
    e.preventDefault()
    setIsSubmitting(true)

    const { error } = await updateExercise(selectedExercise.id, formData)

    if (error) {
      alert('Error updating exercise: ' + error)
    } else {
      setShowEditModal(false)
      setSelectedExercise(null)
      resetForm()
    }

    setIsSubmitting(false)
  }

  const handleDeleteConfirm = async () => {
    if (selectedExercise) {
      const { error } = await deleteExercise(selectedExercise.id)
      if (error) {
        alert('Error deleting exercise: ' + error)
      } else {
        setShowDeleteModal(false)
        setSelectedExercise(null)
      }
    }
  }

  const filteredExercises = exercises.filter(ex =>
    ex.title.toLowerCase().includes(search.toLowerCase())
  )

  const ExerciseForm = ({ onSubmit, submitLabel, isLoading }) => (
    <form onSubmit={onSubmit} className="flex flex-col gap-4">
      <Input
        label="Exercise Title"
        value={formData.title}
        onChange={(e) => setFormData({ ...formData, title: e.target.value })}
        placeholder="e.g. Knee Strengthening"
        required
      />
      <Input
        label="YouTube URL"
        value={formData.youtube_url}
        onChange={(e) => setFormData({ ...formData, youtube_url: e.target.value })}
        placeholder="https://youtube.com/watch?v=..."
      />
      {formData.youtube_url && getYoutubeId(formData.youtube_url) && (
        <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
          <p className="text-xs text-blue-600 dark:text-blue-400 flex items-center gap-2">
            <Youtube size={16} />
            Video will be embedded
          </p>
        </div>
      )}
      <Textarea
        label="Description (Optional)"
        value={formData.description}
        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
        placeholder="Brief description of the exercise..."
        rows={3}
      />
      <div className="grid grid-cols-2 gap-4">
        <Input
          label="Default Sets"
          type="number"
          value={formData.default_sets}
          onChange={(e) => setFormData({ ...formData, default_sets: parseInt(e.target.value) || 1 })}
          min={1}
          max={10}
        />
        <Input
          label="Default Reps"
          type="number"
          value={formData.default_reps}
          onChange={(e) => setFormData({ ...formData, default_reps: parseInt(e.target.value) || 1 })}
          min={1}
          max={50}
        />
      </div>
      <div className="flex gap-3 mt-4">
        <Button
          type="button"
          variant="ghost"
          className="flex-1"
          onClick={() => {
            setShowAddModal(false)
            setShowEditModal(false)
            resetForm()
          }}
        >
          Cancel
        </Button>
        <Button type="submit" className="flex-1" isLoading={isLoading}>
          {submitLabel}
        </Button>
      </div>
    </form>
  )

  return (
    <div className="min-h-screen pb-24" style={{ backgroundColor: '#f5f7f8' }}>
      <Header title="Exercise Library" />

      <main className="max-w-mobile mx-auto px-4 pt-6 space-y-4">
        {/* Search Bar */}
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
          <input
            type="text"
            placeholder="Search exercises..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full h-12 pl-12 pr-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-base focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
          />
        </div>

        {/* Add Exercise Button */}
        <Button onClick={() => setShowAddModal(true)} className="w-full">
          <Plus size={20} className="mr-2" />
          Add New Exercise
        </Button>

        {/* Exercises List */}
        {loading ? (
          <div className="text-center py-12 text-slate-500">
            Loading exercises...
          </div>
        ) : filteredExercises.length === 0 ? (
          <div className="text-center py-12">
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
              <Dumbbell className="text-slate-400" size={32} />
            </div>
            <p className="text-slate-500">
              {search ? 'No exercises found' : 'No exercises yet. Add your first exercise!'}
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredExercises.map((exercise) => (
              <Card key={exercise.id} padding="sm">
                <div className="flex items-start gap-4">
                  {exercise.youtube_url && getYoutubeId(exercise.youtube_url) && (
                    <div className="w-20 h-14 rounded-lg bg-slate-100 dark:bg-slate-800 overflow-hidden shrink-0 relative">
                      <img
                        src={`https://img.youtube.com/vi/${getYoutubeId(exercise.youtube_url)}/mqdefault.jpg`}
                        alt={exercise.title}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 flex items-center justify-center bg-black/30">
                        <Play className="text-white" size={16} fill="white" />
                      </div>
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-slate-900 dark:text-white truncate">
                      {exercise.title}
                    </h3>
                    {exercise.description && (
                      <p className="text-sm text-slate-500 dark:text-slate-400 line-clamp-2">
                        {exercise.description}
                      </p>
                    )}
                    <div className="flex gap-3 mt-2">
                      <span className="text-xs bg-primary/10 text-primary px-2 py-1 rounded-full">
                        {exercise.default_sets} sets × {exercise.default_reps} reps
                      </span>
                    </div>
                  </div>
                  <div className="flex gap-1">
                    <button
                      onClick={() => handleEditClick(exercise)}
                      className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400"
                    >
                      <Edit size={18} />
                    </button>
                    <button
                      onClick={() => {
                        setSelectedExercise(exercise)
                        setShowDeleteModal(true)
                      }}
                      className="p-2 rounded-lg hover:bg-red-50 text-slate-400 hover:text-red-500"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </main>

      {/* Add Exercise Modal */}
      <Modal
        isOpen={showAddModal}
        onClose={() => {
          setShowAddModal(false)
          resetForm()
        }}
        title="Add New Exercise"
      >
        <ExerciseForm onSubmit={handleAddExercise} submitLabel="Add Exercise" isLoading={isSubmitting} />
      </Modal>

      {/* Edit Exercise Modal */}
      <Modal
        isOpen={showEditModal}
        onClose={() => {
          setShowEditModal(false)
          setSelectedExercise(null)
          resetForm()
        }}
        title="Edit Exercise"
      >
        <ExerciseForm onSubmit={handleUpdateExercise} submitLabel="Save Changes" isLoading={isSubmitting} />
      </Modal>

      {/* Delete Modal */}
      <Modal
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        title="Delete Exercise?"
        size="sm"
      >
        <div className="flex flex-col gap-4">
          <p className="text-slate-600 dark:text-slate-300">
            Are you sure you want to delete <strong>{selectedExercise?.title}</strong>? This action cannot be undone.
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

export default ExercisesPage
