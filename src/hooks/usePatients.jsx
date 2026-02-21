import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from './useAuth'

export const usePatients = () => {
  const { user, isDemo, demoData } = useAuth()
  const [patients, setPatients] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (user) {
      fetchPatients()
    }
  }, [user, isDemo])

  const fetchPatients = async () => {
    // Demo mode
    if (isDemo) {
      setPatients(demoData.patients)
      setLoading(false)
      return
    }

    try {
      setLoading(true)
      const { data, error } = await supabase
        .from('patients')
        .select('*')
        .order('created_at', { ascending: false })

      if (error) throw error
      setPatients(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const addPatient = async (patientData) => {
    // Demo mode - just add to local state
    if (isDemo) {
      const newPatient = {
        id: `demo-patient-${Date.now()}`,
        therapist_id: user.id,
        ...patientData,
        created_at: new Date().toISOString(),
      }
      setPatients([newPatient, ...patients])
      return { data: newPatient, error: null }
    }

    try {
      const { data, error } = await supabase
        .from('patients')
        .insert({
          therapist_id: user.id,
          ...patientData,
        })
        .select()
        .single()

      if (error) throw error
      setPatients([data, ...patients])
      return { data, error: null }
    } catch (err) {
      return { data: null, error: err.message }
    }
  }

  const updatePatient = async (id, updates) => {
    // Demo mode
    if (isDemo) {
      const updated = patients.map(p => p.id === id ? { ...p, ...updates } : p)
      setPatients(updated)
      return { data: updated.find(p => p.id === id), error: null }
    }

    try {
      const { data, error } = await supabase
        .from('patients')
        .update(updates)
        .eq('id', id)
        .select()
        .single()

      if (error) throw error
      setPatients(patients.map(p => p.id === id ? data : p))
      return { data, error: null }
    } catch (err) {
      return { data: null, error: err.message }
    }
  }

  const deletePatient = async (id) => {
    // Demo mode
    if (isDemo) {
      setPatients(patients.filter(p => p.id !== id))
      return { error: null }
    }

    try {
      const { error } = await supabase
        .from('patients')
        .delete()
        .eq('id', id)

      if (error) throw error
      setPatients(patients.filter(p => p.id !== id))
      return { error: null }
    } catch (err) {
      return { error: err.message }
    }
  }

  return {
    patients,
    loading,
    error,
    addPatient,
    updatePatient,
    deletePatient,
    refetch: fetchPatients,
  }
}
