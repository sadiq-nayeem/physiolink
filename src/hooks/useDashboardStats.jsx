import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from './useAuth'

// Compliance % across all of a therapist's plans:
//   sum(distinct exercises marked done) / sum(exercises assigned) * 100
// plus a count of active plans. Works in demo mode (localStorage) and against
// Supabase (treatment_plans + compliance_logs).
export const useDashboardStats = (patients) => {
  const { isDemo } = useAuth()
  const [stats, setStats] = useState({ compliance: 0, activePlans: 0, loading: true })

  useEffect(() => {
    let cancelled = false

    const finish = (compliance, activePlans) => {
      if (!cancelled) setStats({ compliance, activePlans, loading: false })
    }

    // --- Demo mode: every plan is stored under `demo-plan-<token>`, with
    //     completed exercise titles under `public-done-<token>`. ---
    if (isDemo) {
      let total = 0, done = 0, count = 0
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i)
        if (!key || !key.startsWith('demo-plan-')) continue
        let plan
        try { plan = JSON.parse(localStorage.getItem(key)) } catch { continue }
        const exercises = plan?.exercises || []
        if (!exercises.length) continue
        count++
        total += exercises.length
        const token = plan.share_token
        const completed = JSON.parse(localStorage.getItem(`public-done-${token}`) || '[]')
        done += exercises.filter(e => completed.includes(e.title)).length
      }
      finish(total > 0 ? Math.round((done / total) * 100) : 0, count)
      return
    }

    if (!supabase || !patients || patients.length === 0) {
      finish(0, 0)
      return
    }

    // --- Supabase mode ---
    ;(async () => {
      try {
        const patientIds = patients.map(p => p.id)
        const { data: plans } = await supabase
          .from('treatment_plans')
          .select('id, exercises')
          .in('patient_id', patientIds)

        if (!plans || plans.length === 0) return finish(0, 0)

        const planIds = plans.map(p => p.id)
        const { data: logs } = await supabase
          .from('compliance_logs')
          .select('plan_id, exercise_title')
          .in('plan_id', planIds)

        // Distinct (plan_id, title) marked done.
        const doneByPlan = {}
        ;(logs || []).forEach(l => {
          (doneByPlan[l.plan_id] ||= new Set()).add(l.exercise_title)
        })

        let total = 0, done = 0
        plans.forEach(plan => {
          const exercises = plan.exercises || []
          total += exercises.length
          const doneSet = doneByPlan[plan.id]
          if (doneSet) done += exercises.filter(e => doneSet.has(e.title)).length
        })

        finish(total > 0 ? Math.round((done / total) * 100) : 0, plans.length)
      } catch (err) {
        console.error('Error loading dashboard stats:', err)
        finish(0, 0)
      }
    })()

    return () => { cancelled = true }
  }, [isDemo, patients])

  return stats
}
