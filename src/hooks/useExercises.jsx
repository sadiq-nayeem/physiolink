import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from './useAuth'

export const useExercises = () => {
  const { user, isDemo, demoData } = useAuth()
  const [exercises, setExercises] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (user) {
      fetchExercises()
    }
  }, [user, isDemo])

  const fetchExercises = async () => {
    // Demo mode
    if (isDemo) {
      setExercises(demoData.exercises)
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
    // Demo mode
    if (isDemo) {
      const newExercise = {
        id: `demo-ex-${Date.now()}`,
        therapist_id: user.id,
        ...exerciseData,
        created_at: new Date().toISOString(),
      }
      setExercises([newExercise, ...exercises])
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
    // Demo mode
    if (isDemo) {
      const updated = exercises.map(e => e.id === id ? { ...e, ...updates } : e)
      setExercises(updated)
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
    // Demo mode
    if (isDemo) {
      setExercises(exercises.filter(e => e.id !== id))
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
