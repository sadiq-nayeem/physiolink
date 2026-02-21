import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Plus, Minus, Check, Search, Youtube, FlaskConical } from 'lucide-react'
import { useAuth } from '../hooks/useAuth'
import { usePatients } from '../hooks/usePatients'
import { useExercises } from '../hooks/useExercises'
import Header from '../components/layout/Header'
import BottomNav from '../components/layout/BottomNav'
import Button from '../components/ui/Button'
import Input from '../components/ui/Input'
import Textarea from '../components/ui/Textarea'
import Card from '../components/ui/Card'

const AssessmentPage = () => {
  const { patientId } = useParams()
  const navigate = useNavigate()
  const { isDemo } = useAuth()
  const { patients } = usePatients()
  const { exercises, getYoutubeId } = useExercises()

  const [patient, setPatient] = useState(null)
  const [step, setStep] = useState(1)
  const [plans, setPlans] = useState([])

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
    // Find patient from patients list (works for both demo and real mode)
    const foundPatient = patients.find(p => p.id === patientId)
    setPatient(foundPatient || null)

    // Load existing plans for this patient
    const existingPlans = JSON.parse(localStorage.getItem(`demo-plans-${patientId}`) || '[]')
    setPlans(existingPlans)
  }, [patientId, patients])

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

      const planData = {
        id: crypto.randomUUID(),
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
        created_at: new Date().toISOString(),
      }

      if (isDemo) {
        // Demo mode - save to localStorage
        const updatedPlans = [...plans, planData]
        setPlans(updatedPlans)
        localStorage.setItem(`demo-plans-${patientId}`, JSON.stringify(updatedPlans))
        localStorage.setItem(`demo-plan-${share_token}`, JSON.stringify(planData))
        navigate(`/plans/${share_token}`)
      } else {
        // Real mode - save to Supabase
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
        navigate(`/plans/${data.share_token}`)
      }
    } catch (error) {
      alert('Error creating plan: ' + error.message)
    }
  }

  const redFlagsList = [
    { id: 'fever', label: 'Fever', icon: '🌡️' },
    { id: 'weight_loss', label: 'Unexplained Weight Loss', icon: '⚖️' },
    { id: 'numbness', label: 'Numbness/Tingling', icon: '📍' },
    { id: 'night_pain', label: 'Night Pain', icon: '🌙' },
    { id: 'history_cancer', label: 'Cancer History', icon: '🏥' },
  ]

  if (!patient) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center px-4" style={{ backgroundColor: '#f5f7f8' }}>
        <p className="text-slate-500 mb-4">Patient not found</p>
        <Button onClick={() => navigate('/patients')}>Go Back</Button>
      </div>
    )
  }

  if (step === 1) {
    return (
      <div className="min-h-screen pb-24" style={{ backgroundColor: '#f5f7f8' }}>
        <Header>
          <button
            onClick={() => navigate(`/patients/${patientId}`)}
            className="p-2 -ml-2 rounded-lg hover:bg-slate-100 text-slate-500"
          >
            <ArrowLeft size={24} />
          </button>
        </Header>

        <main className="max-w-mobile mx-auto px-4 pt-4 space-y-6">
          {/* Demo Mode Banner */}
          {isDemo && (
            <div className="bg-purple-100 border border-purple-200 rounded-xl p-3 flex items-center gap-2">
              <FlaskConical className="text-purple-600" size={16} />
              <p className="text-xs text-purple-700">Demo Mode - Plan will be saved locally</p>
            </div>
          )}

          {/* Progress */}
          <div className="flex items-center gap-2">
            <div className="flex-1 h-2 rounded-full" style={{ backgroundColor: '#0d7ff2' }}></div>
            <div className="flex-1 h-2 rounded-full bg-slate-200"></div>
          </div>

          <div>
            <h2 className="text-2xl font-bold" style={{ color: '#0f172a' }}>Patient Assessment</h2>
            <p className="text-slate-500">{patient.name}</p>
          </div>

          <Card>
            <div className="space-y-6">
              {/* Pain Level */}
              <div>
                <label className="text-sm font-semibold text-slate-700 mb-3 block">
                  Pain Level (1-10): <span className="text-xl font-bold" style={{ color: '#0d7ff2' }}>{assessment.pain_level}</span>
                </label>
                <input
                  type="range"
                  min="1"
                  max="10"
                  value={assessment.pain_level}
                  onChange={(e) => setAssessment({ ...assessment, pain_level: parseInt(e.target.value) })}
                  className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer"
                  style={{ accentColor: '#0d7ff2' }}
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
                <label className="text-sm font-semibold text-slate-700 mb-2 block">
                  Mobility Level
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {['limited', 'partial', 'normal'].map((level) => (
                    <button
                      key={level}
                      type="button"
                      onClick={() => setAssessment({ ...assessment, mobility: level })}
                      className={`p-3 rounded-lg border-2 text-sm font-medium transition-all ${
                        assessment.mobility === level
                          ? 'border-primary bg-primary/10 text-primary'
                          : 'border-slate-200 text-slate-600'
                      }`}
                    >
                      {level.charAt(0).toUpperCase() + level.slice(1)}
                    </button>
                  ))}
                </div>
              </div>

              {/* Red Flags */}
              <div>
                <label className="text-sm font-semibold text-slate-700 mb-3 block">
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
                          ? 'border-red-500 bg-red-50 text-red-600'
                          : 'border-slate-200 text-slate-600'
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
    <div className="min-h-screen pb-24" style={{ backgroundColor: '#f5f7f8' }}>
      <Header>
        <button
          onClick={() => setStep(1)}
          className="p-2 -ml-2 rounded-lg hover:bg-slate-100 text-slate-500"
        >
          <ArrowLeft size={24} />
        </button>
      </Header>

      <main className="max-w-mobile mx-auto px-4 pt-4 space-y-6">
        {/* Progress */}
        <div className="flex items-center gap-2">
          <div className="flex-1 h-2 rounded-full" style={{ backgroundColor: '#0d7ff2' }}></div>
          <div className="flex-1 h-2 rounded-full" style={{ backgroundColor: '#0d7ff2' }}></div>
        </div>

        <div>
          <h2 className="text-2xl font-bold" style={{ color: '#0f172a' }}>Select Exercises</h2>
          <p className="text-slate-500">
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
            className="w-full h-12 pl-12 pr-4 bg-white border border-slate-200 rounded-xl text-base"
          />
        </div>

        {/* Selected Exercises */}
        {selectedExercises.length > 0 && (
          <div>
            <h3 className="text-sm font-semibold text-slate-700 mb-3">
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
                    <div className="flex-1">
                      <p className="font-medium" style={{ color: '#0f172a' }}>{exercise.title}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => updateExerciseReps(exercise.id, 'assigned_sets', Math.max(1, exercise.assigned_sets - 1))}
                            className="w-6 h-6 rounded bg-slate-100 flex items-center justify-center"
                          >
                            <Minus size={12} />
                          </button>
                          <span className="text-sm font-medium w-8 text-center">{exercise.assigned_sets}</span>
                          <button
                            type="button"
                            onClick={() => updateExerciseReps(exercise.id, 'assigned_sets', exercise.assigned_sets + 1)}
                            className="w-6 h-6 rounded bg-slate-100 flex items-center justify-center"
                          >
                            <Plus size={12} />
                          </button>
                          <span className="text-xs text-slate-500">sets</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => updateExerciseReps(exercise.id, 'assigned_reps', Math.max(1, exercise.assigned_reps - 1))}
                            className="w-6 h-6 rounded bg-slate-100 flex items-center justify-center"
                          >
                            <Minus size={12} />
                          </button>
                          <span className="text-sm font-medium w-8 text-center">{exercise.assigned_reps}</span>
                          <button
                            type="button"
                            onClick={() => updateExerciseReps(exercise.id, 'assigned_reps', exercise.assigned_reps + 1)}
                            className="w-6 h-6 rounded bg-slate-100 flex items-center justify-center"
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
          <h3 className="text-sm font-semibold text-slate-700 mb-3">
            Available Exercises
          </h3>
          {exercises.filter(ex => !selectedExercises.find(se => se.id === ex.id)).length === 0 ? (
            <Card>
              <p className="text-center text-slate-500 py-4">No exercises available</p>
            </Card>
          ) : (
            <div className="space-y-2">
              {exercises
                .filter(ex => !selectedExercises.find(se => se.id === ex.id))
                .filter(ex => ex.title.toLowerCase().includes(searchExercises.toLowerCase()))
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
                        <p className="font-medium" style={{ color: '#0f172a' }}>{exercise.title}</p>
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

      <BottomNav />
    </div>
  )
}

export default AssessmentPage
