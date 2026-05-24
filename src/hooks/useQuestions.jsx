import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from './useAuth'
import { QUESTION_BANK } from '../data/questionBank'

const DEMO_KEY = 'demo-questions'

export const useQuestions = () => {
  const { user, isDemo } = useAuth()
  const [questions, setQuestions] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (user) fetchQuestions()
  }, [user, isDemo])

  const fetchQuestions = async () => {
    if (isDemo) {
      const stored = localStorage.getItem(DEMO_KEY)
      if (stored) {
        setQuestions(JSON.parse(stored))
      } else {
        setQuestions(QUESTION_BANK)
        localStorage.setItem(DEMO_KEY, JSON.stringify(QUESTION_BANK))
      }
      setLoading(false)
      return
    }

    try {
      setLoading(true)
      const { data, error } = await supabase
        .from('questions')
        .select('*')
        .order('sort_order', { ascending: true })
      if (error) throw error
      setQuestions(data || [])
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const addQuestion = async (data) => {
    const newQ = {
      id: `c-${crypto.randomUUID()}`,
      sort_order: 1000 + questions.length,
      is_red_flag: false,
      red_flag_trigger: null,
      is_required: false,
      options: null,
      text_bn: null,
      ...data,
      owner_id: isDemo ? 'demo-user-id' : user.id,
      created_at: new Date().toISOString(),
    }

    if (isDemo) {
      const updated = [...questions, newQ]
      setQuestions(updated)
      localStorage.setItem(DEMO_KEY, JSON.stringify(updated))
      return { data: newQ, error: null }
    }

    try {
      const { data: row, error } = await supabase
        .from('questions')
        .insert(newQ)
        .select()
        .single()
      if (error) throw error
      setQuestions(prev => [...prev, row])
      return { data: row, error: null }
    } catch (err) {
      return { data: null, error: err.message }
    }
  }

  const updateQuestion = async (id, updates) => {
    if (isDemo) {
      const updated = questions.map(q => q.id === id ? { ...q, ...updates } : q)
      setQuestions(updated)
      localStorage.setItem(DEMO_KEY, JSON.stringify(updated))
      return { data: updated.find(q => q.id === id), error: null }
    }

    try {
      const { data, error } = await supabase
        .from('questions')
        .update(updates)
        .eq('id', id)
        .select()
        .single()
      if (error) throw error
      setQuestions(prev => prev.map(q => q.id === id ? data : q))
      return { data, error: null }
    } catch (err) {
      return { data: null, error: err.message }
    }
  }

  const deleteQuestion = async (id) => {
    if (isDemo) {
      const updated = questions.filter(q => q.id !== id)
      setQuestions(updated)
      localStorage.setItem(DEMO_KEY, JSON.stringify(updated))
      return { error: null }
    }

    try {
      const { error } = await supabase
        .from('questions')
        .delete()
        .eq('id', id)
      if (error) throw error
      setQuestions(prev => prev.filter(q => q.id !== id))
      return { error: null }
    } catch (err) {
      return { error: err.message }
    }
  }

  const ownerId = isDemo ? 'demo-user-id' : user?.id
  const isOwn = (q) => q.owner_id && q.owner_id === ownerId
  const isGlobal = (q) => !q.owner_id

  const byCategory = (category) => questions.filter(q => q.category === category)
  const customByCategory = (category) => questions.filter(q => isOwn(q) && q.category === category)

  return {
    questions,
    loading,
    error,
    addQuestion,
    updateQuestion,
    deleteQuestion,
    refetch: fetchQuestions,
    isOwn,
    isGlobal,
    byCategory,
    customByCategory,
  }
}
