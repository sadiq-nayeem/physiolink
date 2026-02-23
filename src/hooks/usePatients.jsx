import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from './useAuth'

// Initial demo patients
const INITIAL_DEMO_PATIENTS = [
  {
    id: 'demo-patient-1',
    therapist_id: 'demo-user-id',
    name: 'Fatema Begum',
    phone: '01712345678',
    condition: 'Lower back pain',
    created_at: new Date().toISOString(),
  },
  {
    id: 'demo-patient-2',
    therapist_id: 'demo-user-id',
    name: 'Ahmed Rahman',
    phone: '01812345678',
    condition: 'Post-knee surgery recovery',
    created_at: new Date(Date.now() - 86400000).toISOString(),
  },
  {
    id: 'demo-patient-3',
    therapist_id: 'demo-user-id',
    name: 'Rahim Uddin',
    phone: '01912345678',
    condition: 'Shoulder impingement',
    created_at: new Date(Date.now() - 172800000).toISOString(),
  },
]

export const usePatients = () => {
  const { user, isDemo } = useAuth()
  const [patients, setPatients] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (user) {
      fetchPatients()
    }
  }, [user, isDemo])

  const fetchPatients = async () => {
    // Demo mode - load from localStorage first, fallback to initial data
    if (isDemo) {
      const stored = localStorage.getItem('demo-patients')
      if (stored) {
        setPatients(JSON.parse(stored))
      } else {
        setPatients(INITIAL_DEMO_PATIENTS)
        localStorage.setItem('demo-patients', JSON.stringify(INITIAL_DEMO_PATIENTS))
      }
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
    // Demo mode - add to localStorage
    if (isDemo) {
      const newPatient = {
        id: `demo-patient-${Date.now()}`,
        therapist_id: user.id,
        ...patientData,
        created_at: new Date().toISOString(),
      }
      const updated = [newPatient, ...patients]
      setPatients(updated)
      localStorage.setItem('demo-patients', JSON.stringify(updated))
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
      localStorage.setItem('demo-patients', JSON.stringify(updated))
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
      const updated = patients.filter(p => p.id !== id)
      setPatients(updated)
      localStorage.setItem('demo-patients', JSON.stringify(updated))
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
