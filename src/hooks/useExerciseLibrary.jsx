import { useState, useEffect } from 'react'
import { supabase, isSupabaseConfigured } from '../lib/supabase'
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
  const [exercises, setExercises] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!isSupabaseConfigured) {
      setExercises(libraryData.exercises)
      setLoading(false)
      return
    }

    supabase
      .from('exercise_library')
      .select('*')
      .order('category')
      .then(({ data, error }) => {
        if (error || !data?.length) {
          setExercises(libraryData.exercises)
        } else {
          setExercises(data)
        }
        setLoading(false)
      })
  }, [])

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

  return { exercises, loading, getYoutubeId, toPlannedExercise }
}
