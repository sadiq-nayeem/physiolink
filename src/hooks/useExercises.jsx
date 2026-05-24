import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from './useAuth'

// Initial demo exercises
const INITIAL_DEMO_EXERCISES = [
  {
    id: 'demo-ex-1',
    therapist_id: 'demo-user-id',
    title: 'Knee Strengthening - Squats',
    youtube_url: 'https://www.youtube.com/watch?v=SW_C1A-rejs',
    description: 'Basic bodyweight squats for knee rehabilitation',
    default_sets: 3,
    default_reps: 10,
    created_at: new Date().toISOString(),
  },
  {
    id: 'demo-ex-2',
    therapist_id: 'demo-user-id',
    title: 'Shoulder Circles',
    youtube_url: 'https://www.youtube.com/watch?v=4WqT5Q2-9pY',
    description: 'Gentle shoulder mobility exercise',
    default_sets: 2,
    default_reps: 15,
    created_at: new Date().toISOString(),
  },
  {
    id: 'demo-ex-3',
    therapist_id: 'demo-user-id',
    title: 'Cat-Cow Stretch',
    youtube_url: 'https://www.youtube.com/watch?v=kqnua4rHVVA',
    description: 'Spine flexibility exercise for back pain',
    default_sets: 3,
    default_reps: 8,
    created_at: new Date().toISOString(),
  },
]

export const useExercises = () => {
  const { user, isDemo } = useAuth()
  const [exercises, setExercises] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (user) {
      fetchExercises()
    }
  }, [user, isDemo])

  const fetchExercises = async () => {
    // Demo mode - load from localStorage first, fallback to initial data
    if (isDemo) {
      const stored = localStorage.getItem('demo-exercises')
      if (stored) {
        setExercises(JSON.parse(stored))
      } else {
        setExercises(INITIAL_DEMO_EXERCISES)
        localStorage.setItem('demo-exercises', JSON.stringify(INITIAL_DEMO_EXERCISES))
      }
      setLoading(false)
      return
    }

    try {
      setLoading(true)
      const { data, error } = await supabase
        .from('exercises')
        .select('*')
        .order('created_at', { ascending: false })

      if (error) throw error
      setExercises(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const addExercise = async (exerciseData) => {
    // Demo mode - save to localStorage
    if (isDemo) {
      const newExercise = {
        id: `demo-ex-${Date.now()}`,
        therapist_id: user.id,
        ...exerciseData,
        created_at: new Date().toISOString(),
      }
      const updated = [newExercise, ...exercises]
      setExercises(updated)
      localStorage.setItem('demo-exercises', JSON.stringify(updated))
      return { data: newExercise, error: null }
    }

    try {
      const { data, error } = await supabase
        .from('exercises')
        .insert({
          therapist_id: user.id,
          ...exerciseData,
        })
        .select()
        .single()

      if (error) throw error
      setExercises([data, ...exercises])
      return { data, error: null }
    } catch (err) {
      return { data: null, error: err.message }
    }
  }

  const updateExercise = async (id, updates) => {
    // Demo mode - save to localStorage
    if (isDemo) {
      const updated = exercises.map(e => e.id === id ? { ...e, ...updates } : e)
      setExercises(updated)
      localStorage.setItem('demo-exercises', JSON.stringify(updated))
      return { data: updated.find(e => e.id === id), error: null }
    }

    try {
      const { data, error } = await supabase
        .from('exercises')
        .update(updates)
        .eq('id', id)
        .select()
        .single()

      if (error) throw error
      setExercises(exercises.map(e => e.id === id ? data : e))
      return { data, error: null }
    } catch (err) {
      return { data: null, error: err.message }
    }
  }

  const deleteExercise = async (id) => {
    // Demo mode - save to localStorage
    if (isDemo) {
      const updated = exercises.filter(e => e.id !== id)
      setExercises(updated)
      localStorage.setItem('demo-exercises', JSON.stringify(updated))
      return { error: null }
    }

    try {
      const { error } = await supabase
        .from('exercises')
        .delete()
        .eq('id', id)

      if (error) throw error
      setExercises(exercises.filter(e => e.id !== id))
      return { error: null }
    } catch (err) {
      return { error: err.message }
    }
  }

  // Extract YouTube video ID from URL
  const getYoutubeId = (url) => {
    if (!url) return null
    const regex = /(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/
    const match = url.match(regex)
    return match ? match[1] : null
  }

  return {
    exercises,
    loading,
    error,
    addExercise,
    updateExercise,
    deleteExercise,
    refetch: fetchExercises,
    getYoutubeId,
  }
}
