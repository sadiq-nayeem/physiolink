import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Plus, Minus, Check, Search, Youtube } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { useExercises } from '../hooks/useExercises'
import Header from '../components/layout/Header'
import Button from '../components/ui/Button'
import Input from '../components/ui/Input'
import Textarea from '../components/ui/Textarea'
import Card from '../components/ui/Card'

const AssessmentPage = () => {
  const { patientId } = useParams()
  const navigate = useNavigate()
  const { exercises, getYoutubeId } = useExercises()
  const [patient, setPatient] = useState(null)
  const [step, setStep] = useState(1)

  // Assessment data
  const [assessment, setAssessment] = useState({
    pain_level: 5,
    primary_goal: '',
    mobility: 'partial',
    red_flags: [],
    clinical_notes: '',
  })

  // Exercise selection
  const [selectedExercises, setSelectedExercises] = useState([])
  const [searchExercises, setSearchExercises] = useState('')

  useEffect(() => {
    fetchPatient()
  }, [patientId])

  const fetchPatient = async () => {
    const { data } = await supabase
      .from('patients')
      .select('*')
      .eq('id', patientId)
      .single()

    setPatient(data)
  }

  const toggleExercise = (exercise) => {
    const exists = selectedExercises.find(e => e.id === exercise.id)
    if (exists) {
      setSelectedExercises(selectedExercises.filter(e => e.id !== exercise.id))
    } else {
      setSelectedExercises([...selectedExercises, {
        ...exercise,
        assigned_sets: exercise.default_sets,
        assigned_reps: exercise.default_reps,
      }])
    }
  }

  const updateExerciseReps = (exerciseId, field, value) => {
    setSelectedExercises(selectedExercises.map(e =>
      e.id === exerciseId ? { ...e, [field]: value } : e
    ))
  }

  const toggleRedFlag = (flag) => {
    if (assessment.red_flags.includes(flag)) {
      setAssessment({ ...assessment, red_flags: assessment.red_flags.filter(f => f !== flag) })
    } else {
      setAssessment({ ...assessment, red_flags: [...assessment.red_flags, flag] })
    }
  }

  const handleCreatePlan = async () => {
    try {
      const share_token = crypto.randomUUID()

      const { data, error } = await supabase
        .from('treatment_plans')
        .insert({
          patient_id: patientId,
          share_token,
          assessment_data: assessment,
          exercises: selectedExercises.map(e => ({
            id: e.id,
            title: e.title,
            youtube_url: e.youtube_url,
            description: e.description,
            sets: e.assigned_sets,
            reps: e.assigned_reps,
          })),
        })
        .select('share_token')
        .single()

      if (error) throw error

      // Navigate to plan view with share option
      navigate(`/plans/${data.share_token}`)
    } catch (error) {
      alert('Error creating plan: ' + error.message)
    }
  }

  const filteredExercises = exercises.filter(ex =>
    ex.title.toLowerCase().includes(searchExercises.toLowerCase())
  )

  const redFlagsList = [
    { id: 'fever', label: 'Fever', icon: '🌡️' },
    { id: 'weight_loss', label: 'Unexplained Weight Loss', icon: '⚖️' },
    { id: 'numbness', label: 'Numbness/Tingling', icon: '📍' },
    { id: 'night_pain', label: 'Night Pain', icon: '🌙' },
    { id: 'history_cancer', label: 'Cancer History', icon: '🏥' },
  ]

  if (step === 1) {
    return (
      <div className="min-h-screen bg-background-light pb-24">
        <Header>
          <button
            onClick={() => navigate(`/patients/${patientId}`)}
            className="p-2 -ml-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500"
          >
            <ArrowLeft size={24} />
          </button>
        </Header>

        <main className="max-w-mobile mx-auto px-4 pt-4 space-y-6">
          {/* Progress */}
          <div className="flex items-center gap-2">
            <div className="flex-1 h-2 bg-primary rounded-full" />
            <div className="flex-1 h-2 bg-slate-200 dark:bg-slate-700 rounded-full" />
          </div>

          <div>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Patient Assessment</h2>
            <p className="text-slate-500 dark:text-slate-400">{patient?.name}</p>
          </div>

          <Card>
            <div className="space-y-6">
              {/* Pain Level */}
              <div>
                <label className="text-sm font-semibold text-slate-700 dark:text-slate-200 mb-3 block">
                  Pain Level (1-10): <span className="text-primary text-xl">{assessment.pain_level}</span>
                </label>
                <input
                  type="range"
                  min="1"
                  max="10"
                  value={assessment.pain_level}
                  onChange={(e) => setAssessment({ ...assessment, pain_level: parseInt(e.target.value) })}
                  className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-primary"
                />
                <div className="flex justify-between text-xs text-slate-400 mt-1">
                  <span>Mild</span>
                  <span>Moderate</span>
                  <span>Severe</span>
                </div>
              </div>

              {/* Primary Goal */}
              <Input
                label="Primary Goal"
                value={assessment.primary_goal}
                onChange={(e) => setAssessment({ ...assessment, primary_goal: e.target.value })}
                placeholder="e.g. Walk without pain, Return to sports"
                required
              />

              {/* Mobility Level */}
              <div>
                <label className="text-sm font-semibold text-slate-700 dark:text-slate-200 mb-2 block">
                  Mobility Level
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {['limited', 'partial', 'normal'].map((level) => (
                    <button
                      key={level}
                      type="button"
                      onClick={() => setAssessment({ ...assessment, mobility: level })}
                      className={`p-3 rounded-lg border-2 text-sm font-medium capitalize transition-colors ${
                        assessment.mobility === level
                          ? 'border-primary bg-primary/10 text-primary'
                          : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      {level}
                    </button>
                  ))}
                </div>
              </div>

              {/* Red Flags */}
              <div>
                <label className="text-sm font-semibold text-slate-700 dark:text-slate-200 mb-3 block">
                  Red Flags (select any that apply)
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {redFlagsList.map((flag) => (
                    <button
                      key={flag.id}
                      type="button"
                      onClick={() => toggleRedFlag(flag.id)}
                      className={`p-3 rounded-lg border-2 text-sm font-medium transition-all ${
                        assessment.red_flags.includes(flag.id)
                          ? 'border-red-500 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400'
                          : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      <span className="text-lg mr-1">{flag.icon}</span>
                      {flag.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Clinical Notes */}
              <Textarea
                label="Clinical Notes"
                value={assessment.clinical_notes}
                onChange={(e) => setAssessment({ ...assessment, clinical_notes: e.target.value })}
                placeholder="Detailed assessment notes, observations, recommendations..."
                rows={4}
              />
            </div>
          </Card>

          <Button
            className="w-full"
            onClick={() => setStep(2)}
            disabled={!assessment.primary_goal.trim()}
          >
            Continue to Exercises
          </Button>
        </main>
      </div>
    )
  }

  // Step 2: Exercise Selection
  return (
    <div className="min-h-screen bg-background-light pb-24">
      <Header>
        <button
          onClick={() => setStep(1)}
          className="p-2 -ml-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500"
        >
          <ArrowLeft size={24} />
        </button>
      </Header>

      <main className="max-w-mobile mx-auto px-4 pt-4 space-y-6">
        {/* Progress */}
        <div className="flex items-center gap-2">
          <div className="flex-1 h-2 bg-primary rounded-full" />
          <div className="flex-1 h-2 bg-primary rounded-full" />
        </div>

        <div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Select Exercises</h2>
          <p className="text-slate-500 dark:text-slate-400">
            {selectedExercises.length} exercise{selectedExercises.length !== 1 ? 's' : ''} selected
          </p>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
          <input
            type="text"
            placeholder="Search exercises..."
            value={searchExercises}
            onChange={(e) => setSearchExercises(e.target.value)}
            className="w-full h-12 pl-12 pr-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-base focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
          />
        </div>

        {/* Selected Exercises */}
        {selectedExercises.length > 0 && (
          <div>
            <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-3">
              Selected Exercises
            </h3>
            <div className="space-y-2">
              {selectedExercises.map((exercise) => (
                <Card key={exercise.id} padding="sm">
                  <div className="flex items-center gap-3">
                    {exercise.youtube_url && getYoutubeId(exercise.youtube_url) && (
                      <img
                        src={`https://img.youtube.com/vi/${getYoutubeId(exercise.youtube_url)}/default.jpg`}
                        alt={exercise.title}
                        className="w-16 h-12 rounded object-cover"
                      />
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-slate-900 dark:text-white text-sm truncate">
                        {exercise.title}
                      </p>
                      <div className="flex items-center gap-2 mt-1">
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => updateExerciseReps(exercise.id, 'assigned_sets', Math.max(1, exercise.assigned_sets - 1))}
                            className="w-6 h-6 rounded bg-slate-100 dark:bg-slate-800 flex items-center justify-center"
                          >
                            <Minus size={12} />
                          </button>
                          <span className="text-sm font-medium w-8 text-center">{exercise.assigned_sets}</span>
                          <button
                            type="button"
                            onClick={() => updateExerciseReps(exercise.id, 'assigned_sets', exercise.assigned_sets + 1)}
                            className="w-6 h-6 rounded bg-slate-100 dark:bg-slate-800 flex items-center justify-center"
                          >
                            <Plus size={12} />
                          </button>
                          <span className="text-xs text-slate-500">sets</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => updateExerciseReps(exercise.id, 'assigned_reps', Math.max(1, exercise.assigned_reps - 1))}
                            className="w-6 h-6 rounded bg-slate-100 dark:bg-slate-800 flex items-center justify-center"
                          >
                            <Minus size={12} />
                          </button>
                          <span className="text-sm font-medium w-8 text-center">{exercise.assigned_reps}</span>
                          <button
                            type="button"
                            onClick={() => updateExerciseReps(exercise.id, 'assigned_reps', exercise.assigned_reps + 1)}
                            className="w-6 h-6 rounded bg-slate-100 dark:bg-slate-800 flex items-center justify-center"
                          >
                            <Plus size={12} />
                          </button>
                          <span className="text-xs text-slate-500">reps</span>
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleExercise(exercise)}
                      className="p-2 rounded-lg hover:bg-red-50 text-red-500"
                    >
                      <Minus size={18} />
                    </button>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* Available Exercises */}
        <div>
          <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-3">
            Available Exercises
          </h3>
          {filteredExercises.length === 0 ? (
            <Card>
              <p className="text-center text-slate-500 py-4">No exercises found</p>
            </Card>
          ) : (
            <div className="space-y-2">
              {filteredExercises
                .filter(ex => !selectedExercises.find(se => se.id === ex.id))
                .map((exercise) => (
                  <Card
                    key={exercise.id}
                    padding="sm"
                    onClick={() => toggleExercise(exercise)}
                    className="cursor-pointer hover:border-primary/50"
                  >
                    <div className="flex items-center gap-3">
                      {exercise.youtube_url && getYoutubeId(exercise.youtube_url) && (
                        <div className="relative w-16 h-12 rounded overflow-hidden shrink-0">
                          <img
                            src={`https://img.youtube.com/vi/${getYoutubeId(exercise.youtube_url)}/default.jpg`}
                            alt={exercise.title}
                            className="w-full h-full object-cover"
                          />
                          <div className="absolute inset-0 flex items-center justify-center bg-black/30">
                            <Youtube className="text-white" size={16} />
                          </div>
                        </div>
                      )}
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-slate-900 dark:text-white text-sm truncate">
                          {exercise.title}
                        </p>
                        <p className="text-xs text-slate-500">
                          {exercise.default_sets} sets × {exercise.default_reps} reps
                        </p>
                      </div>
                      <div className="w-8 h-8 rounded-full border-2 border-slate-200 flex items-center justify-center">
                        <Plus size={16} className="text-slate-400" />
                      </div>
                    </div>
                  </Card>
                ))}
            </div>
          )}
        </div>

        <Button
          className="w-full"
          onClick={handleCreatePlan}
          disabled={selectedExercises.length === 0}
        >
          Create Treatment Plan
        </Button>
      </main>
    </div>
  )
}

export default AssessmentPage
