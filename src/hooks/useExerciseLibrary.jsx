import { useState, useEffect } from 'react'
import { supabase, isSupabaseConfigured } from '../lib/supabase'
import { useAuth } from './useAuth'
import libraryData from '../../exercise_library.json'

export const CATEGORIES = [
  { key: 'lower_back', en: 'Lower back', bn: 'পিঠের নিচ' },
  { key: 'neck',       en: 'Neck',       bn: 'ঘাড়' },
  { key: 'knee',       en: 'Knee',       bn: 'হাঁটু' },
  { key: 'shoulder',   en: 'Shoulder',   bn: 'কাঁধ' },
  { key: 'hip',        en: 'Hip',        bn: 'নিতম্ব' },
  { key: 'post_stroke',en: 'Post-stroke',bn: 'স্ট্রোক পরবর্তী' },
]

export const useExerciseLibrary = () => {
  const { user } = useAuth()
  const [exercises, setExercises] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const getDemoExercises = () => {
    const custom = JSON.parse(localStorage.getItem('demo-exercise-library-custom') || '[]')
    return [...libraryData.exercises, ...custom]
  }

  useEffect(() => {
    fetchExercises()
  }, [user?.id])

  const fetchExercises = async () => {
    if (!isSupabaseConfigured) {
      setExercises(getDemoExercises())
      setLoading(false)
      return
    }

    try {
      setLoading(true)
      const { data, error } = await supabase
        .from('exercise_library')
        .select('*')
        .order('category')
        .order('title_en')

      if (error) throw error
      setExercises(data?.length ? data : libraryData.exercises)
    } catch (err) {
      setError(err.message)
      setExercises(libraryData.exercises)
    } finally {
      setLoading(false)
    }
  }

  const addExercise = async exerciseData => {
    if (!isSupabaseConfigured) {
      const newExercise = {
        id: `custom-${Date.now()}`,
        ...exerciseData,
        source: 'custom',
        created_by: 'demo-user-id',
        created_at: new Date().toISOString(),
      }
      const custom = JSON.parse(localStorage.getItem('demo-exercise-library-custom') || '[]')
      localStorage.setItem('demo-exercise-library-custom', JSON.stringify([...custom, newExercise]))
      setExercises(getDemoExercises())
      return { data: newExercise, error: null }
    }

    try {
      const { data, error } = await supabase
        .from('exercise_library')
        .insert({
          ...exerciseData,
          id: `custom-${crypto.randomUUID()}`,
          source: 'custom',
          created_by: user?.id,
        })
        .select()
        .single()

      if (error) throw error
      setExercises(prev => [...prev, data])
      return { data, error: null }
    } catch (err) {
      return { data: null, error: err.message }
    }
  }

  const updateExercise = async (id, updates) => {
    if (!isSupabaseConfigured) {
      const custom = JSON.parse(localStorage.getItem('demo-exercise-library-custom') || '[]')
      const updated = custom.map(e => e.id === id ? { ...e, ...updates } : e)
      localStorage.setItem('demo-exercise-library-custom', JSON.stringify(updated))
      setExercises(getDemoExercises())
      return { data: updated.find(e => e.id === id), error: null }
    }

    try {
      const { data, error } = await supabase
        .from('exercise_library')
        .update(updates)
        .eq('id', id)
        .select()
        .single()

      if (error) throw error
      setExercises(prev => prev.map(e => e.id === id ? data : e))
      return { data, error: null }
    } catch (err) {
      return { data: null, error: err.message }
    }
  }

  const deleteExercise = async id => {
    if (!isSupabaseConfigured) {
      const custom = JSON.parse(localStorage.getItem('demo-exercise-library-custom') || '[]')
      localStorage.setItem('demo-exercise-library-custom', JSON.stringify(custom.filter(e => e.id !== id)))
      setExercises(getDemoExercises())
      return { error: null }
    }

    try {
      const { error } = await supabase
        .from('exercise_library')
        .delete()
        .eq('id', id)

      if (error) throw error
      setExercises(prev => prev.filter(e => e.id !== id))
      return { error: null }
    } catch (err) {
      return { error: err.message }
    }
  }

  const getYoutubeId = url => {
    if (!url) return null
    const m = url.match(/(?:youtube\.com\/(?:[^/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?/\s]{11})/)
    return m ? m[1] : null
  }

  // Normalize library exercise → plan exercise format
  const toPlannedExercise = (ex) => ({
    id: ex.id,
    title: ex.title_en,
    youtube_url: ex.video_url || '',
    description: ex.purpose || '',
    starting_position: ex.starting_position || '',
    steps: ex.steps || [],
    precautions: ex.precautions || '',
    default_sets: ex.default_sets,
    default_reps: ex.default_reps,
    default_hold_sec: ex.default_hold_sec || null,
    assigned_sets: ex.default_sets,
    assigned_reps: ex.default_reps,
    category: ex.category,
    difficulty: ex.difficulty,
  })

  return {
    exercises,
    loading,
    error,
    addExercise,
    updateExercise,
    deleteExercise,
    refetch: fetchExercises,
    getYoutubeId,
    toPlannedExercise,
  }
}
