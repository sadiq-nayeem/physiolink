import { useState, useEffect, useCallback } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from './useAuth'

const demoKey = (patientId) => `demo-assessments-${patientId}`

export const useAssessments = (patientId) => {
  const { user, isDemo } = useAuth()
  const [assessments, setAssessments] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetchAssessments = useCallback(async () => {
    if (!patientId) { setLoading(false); return }

    if (isDemo) {
      const stored = JSON.parse(localStorage.getItem(demoKey(patientId)) || '[]')
      setAssessments(stored)
      setLoading(false)
      return
    }

    try {
      setLoading(true)
      const { data, error } = await supabase
        .from('assessments')
        .select('*')
        .eq('patient_id', patientId)
        .order('created_at', { ascending: false })
      if (error) throw error
      setAssessments(data || [])
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [patientId, isDemo])

  useEffect(() => {
    if (user) fetchAssessments()
  }, [user, fetchAssessments])

  const create = async ({ chief_complaint, answers, red_flags_triggered, notes }) => {
    const therapistId = isDemo ? 'demo-user-id' : user.id
    const row = {
      id: crypto.randomUUID(),
      patient_id: patientId,
      therapist_id: therapistId,
      chief_complaint: chief_complaint || null,
      answers: answers || {},
      red_flags_triggered: red_flags_triggered || [],
      notes: notes || null,
      created_at: new Date().toISOString(),
    }

    if (isDemo) {
      const existing = JSON.parse(localStorage.getItem(demoKey(patientId)) || '[]')
      const updated = [row, ...existing]
      localStorage.setItem(demoKey(patientId), JSON.stringify(updated))
      setAssessments(updated)
      return { data: row, error: null }
    }

    try {
      const { data, error } = await supabase
        .from('assessments')
        .insert(row)
        .select()
        .single()
      if (error) throw error
      setAssessments(prev => [data, ...prev])
      return { data, error: null }
    } catch (err) {
      return { data: null, error: err.message }
    }
  }

  const getLatest = () => assessments[0] || null

  const getById = (id) => assessments.find(a => a.id === id) || null

  return { assessments, loading, error, create, getLatest, getById, refetch: fetchAssessments }
}
