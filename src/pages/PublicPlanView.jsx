import { useState, useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { Check, Youtube, Play, Calendar } from 'lucide-react'
import { supabase } from '../lib/supabase'

const PublicPlanView = () => {
  const { shareToken } = useParams()
  const [plan, setPlan] = useState(null)
  const [patient, setPatient] = useState(null)
  const [loading, setLoading] = useState(true)
  const [completedExercises, setCompletedExercises] = useState([])
  const [justCompleted, setJustCompleted] = useState(null)

  useEffect(() => {
    fetchPlan()
    fetchComplianceLogs()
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
      .select('name, created_at')
      .eq('id', patientId)
      .single()

    setPatient(data)
  }

  const fetchComplianceLogs = async () => {
    // First get the plan ID
    const { data: planData } = await supabase
      .from('treatment_plans')
      .select('id')
      .eq('share_token', shareToken)
      .single()

    if (planData) {
      const { data: logs } = await supabase
        .from('compliance_logs')
        .select('exercise_title')
        .eq('plan_id', planData.id)

      if (logs) {
        setCompletedExercises(logs.map(log => log.exercise_title))
      }
    }
  }

  const markAsDone = async (exerciseTitle) => {
    // Get plan ID first
    const { data: planData } = await supabase
      .from('treatment_plans')
      .select('id')
      .eq('share_token', shareToken)
      .single()

    if (!planData) return

    // Check if already completed today
    const { data: existingLog } = await supabase
      .from('compliance_logs')
      .select('*')
      .eq('plan_id', planData.id)
      .eq('exercise_title', exerciseTitle)
      .gte('completed_at', new Date().toDateString())
      .single()

    if (existingLog) {
      alert('You have already completed this exercise today!')
      return
    }

    // Log completion
    const { error } = await supabase
      .from('compliance_logs')
      .insert({
        plan_id: planData.id,
        exercise_title: exerciseTitle,
      })

    if (!error) {
      setCompletedExercises([...completedExercises, exerciseTitle])
      setJustCompleted(exerciseTitle)
      setTimeout(() => setJustCompleted(null), 2000)
    }
  }

  const getYoutubeId = (url) => {
    if (!url) return null
    const regex = /(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/
    const match = url.match(regex)
    return match ? match[1] : null
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background-light flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-slate-500">Loading your treatment plan...</p>
        </div>
      </div>
    )
  }

  if (!plan) {
    return (
      <div className="min-h-screen bg-background-light flex items-center justify-center px-4">
        <div className="text-center max-w-md">
          <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-red-100 flex items-center justify-center">
            <span className="text-4xl">😕</span>
          </div>
          <h1 className="text-xl font-bold text-slate-900 mb-2">Plan Not Found</h1>
          <p className="text-slate-500">
            This treatment plan link may be expired or incorrect. Please contact your physiotherapist.
          </p>
        </div>
      </div>
    )
  }

  const completedCount = completedExercises.length
  const totalCount = plan.exercises?.length || 0
  const progressPercent = totalCount > 0 ? (completedCount / totalCount) * 100 : 0

  return (
    <div className="min-h-screen bg-background-light pb-8">
      {/* Header */}
      <div className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-mobile mx-auto px-4 py-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary">
              <span className="text-xl">🏥</span>
            </div>
            <div>
              <h1 className="text-lg font-bold text-slate-900">PhysioLink BD</h1>
              <p className="text-xs text-slate-500">Your Treatment Plan</p>
            </div>
          </div>
        </div>
      </div>

      <main className="max-w-mobile mx-auto px-4 py-6 space-y-6">
        {/* Welcome Card */}
        <div className="bg-gradient-to-br from-primary to-blue-600 rounded-2xl p-6 text-white shadow-lg">
          <h2 className="text-2xl font-bold mb-1">
            Hello, {patient?.name?.split(' ')[0] || 'Patient'}!
          </h2>
          <p className="text-white/80 text-sm mb-4">
            Here are your exercises for today
          </p>

          {/* Progress Bar */}
          <div className="bg-white/20 rounded-full h-3 mb-2">
            <div
              className="bg-white rounded-full h-3 transition-all duration-500"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
          <p className="text-sm text-white/90">
            {completedCount} of {totalCount} exercises completed today
          </p>
        </div>

        {/* Assessment Info */}
        {plan.assessment_data?.primary_goal && (
          <div className="bg-amber-50 dark:bg-amber-900/20 rounded-xl p-4 border border-amber-200 dark:border-amber-800">
            <p className="text-xs text-amber-600 dark:text-amber-400 font-semibold mb-1">YOUR GOAL</p>
            <p className="text-base font-medium text-amber-900 dark:text-amber-100">
              {plan.assessment_data.primary_goal}
            </p>
          </div>
        )}

        {/* Exercises */}
        <div>
          <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">
            Today's Exercises
          </h3>

          <div className="space-y-4">
            {plan.exercises?.map((exercise, index) => {
              const youtubeId = getYoutubeId(exercise.youtube_url)
              const isCompleted = completedExercises.includes(exercise.title)
              const isJustCompleted = justCompleted === exercise.title

              return (
                <div
                  key={index}
                  className={`bg-white dark:bg-slate-900 rounded-2xl overflow-hidden shadow-sm border-2 transition-all ${
                    isCompleted ? 'border-green-500' : 'border-slate-200 dark:border-slate-800'
                  }`}
                >
                  {/* Exercise Header */}
                  <div className="p-4">
                    <div className="flex items-start gap-4">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center text-lg font-bold shrink-0 ${
                        isCompleted ? 'bg-green-100 text-green-600' : 'bg-primary/10 text-primary'
                      }`}>
                        {isCompleted ? <Check size={20} /> : index + 1}
                      </div>
                      <div className="flex-1">
                        <h4 className="text-lg font-bold text-slate-900 dark:text-white">
                          {exercise.title}
                        </h4>
                        <div className="flex gap-4 mt-2">
                          <span className="text-sm text-slate-600 dark:text-slate-400">
                            <span className="font-bold text-primary">{exercise.sets}</span> sets
                          </span>
                          <span className="text-sm text-slate-600 dark:text-slate-400">
                            <span className="font-bold text-primary">{exercise.reps}</span> reps
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* YouTube Video */}
                  {youtubeId && (
                    <div className="px-4 pb-4">
                      <div className="rounded-xl overflow-hidden bg-black aspect-video">
                        <iframe
                          width="100%"
                          height="100%"
                          src={`https://www.youtube.com/embed/${youtubeId}`}
                          title={exercise.title}
                          frameBorder="0"
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                          allowFullScreen
                          className="w-full h-full"
                        />
                      </div>
                    </div>
                  )}

                  {/* Exercise Description */}
                  {exercise.description && (
                    <div className="px-4 pb-4">
                      <p className="text-sm text-slate-600 dark:text-slate-400">
                        {exercise.description}
                      </p>
                    </div>
                  )}

                  {/* Mark as Done Button */}
                  <div className="p-4 bg-slate-50 dark:bg-slate-800 border-t border-slate-100 dark:border-slate-700">
                    <button
                      onClick={() => markAsDone(exercise.title)}
                      disabled={isCompleted}
                      className={`w-full h-14 rounded-xl font-bold text-lg flex items-center justify-center gap-2 transition-all ${
                        isJustCompleted
                          ? 'bg-green-500 text-white'
                          : isCompleted
                          ? 'bg-green-100 text-green-600 cursor-default'
                          : 'bg-primary text-white hover:bg-blue-600 active:scale-[0.98] shadow-md shadow-primary/20'
                      }`}
                    >
                      {isJustCompleted ? (
                        <>
                          <Check size={24} />
                          Great Job! Completed!
                        </>
                      ) : isCompleted ? (
                        <>
                          <Check size={24} />
                          Completed Today
                        </>
                      ) : (
                        <>
                          <Check size={24} />
                          Mark as Done
                        </>
                      )}
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Footer */}
        <div className="text-center pt-8">
          <p className="text-sm text-slate-500">
            💪 Keep up the great work! Consistency is key to recovery.
          </p>
          <div className="flex items-center justify-center gap-1 mt-4 text-xs text-slate-400">
            <Calendar size={14} />
            <span>
              Plan created {new Date(plan.created_at).toLocaleDateString('en-BD', {
                day: 'numeric',
                month: 'short',
                year: 'numeric'
              })}
            </span>
          </div>
        </div>
      </main>
    </div>
  )
}

export default PublicPlanView
