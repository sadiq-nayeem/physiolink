import { useState, useEffect } from 'react'
import { useParams, useSearchParams } from 'react-router-dom'
import { Check, ChevronDown, ChevronUp } from 'lucide-react'
import { supabase } from '../lib/supabase'

const toBn = n => String(n).replace(/\d/g, d => '০১২৩৪৫৬৭৮৯'[+d])

const PublicPlanView = () => {
  const { shareToken } = useParams()
  const [searchParams] = useSearchParams()
  const [plan, setPlan] = useState(null)
  const [patient, setPatient] = useState(null)
  const [loading, setLoading] = useState(true)
  const [completed, setCompleted] = useState([])
  const [justDone, setJustDone] = useState(null)
  const [expanded, setExpanded] = useState({})

  useEffect(() => {
    const stored = localStorage.getItem(`public-done-${shareToken}`)
    if (stored) setCompleted(JSON.parse(stored))

    // URL-encoded demo payload — works cross-browser/device
    const dParam = searchParams.get('d')
    if (dParam) {
      try {
        const payload = JSON.parse(atob(dParam))
        setPlan({
          exercises: payload.exercises || [],
          assessment_data: payload.assessment_data || {},
          created_at: payload.created_at || new Date().toISOString(),
          share_token: shareToken,
        })
        if (payload.patient_name) setPatient({ name: payload.patient_name, condition: payload.patient_condition })
        setLoading(false)
        return
      } catch (_) { /* fall through */ }
    }

    // Try same-browser demo localStorage
    const raw = localStorage.getItem(`demo-plan-${shareToken}`)
    if (raw) {
      const p = JSON.parse(raw)
      setPlan(p)
      const demoPatients = JSON.parse(localStorage.getItem('demo-patients') || '[]')
      const pt = demoPatients.find(x => x.id === p.patient_id)
      if (pt) setPatient(pt)
      setLoading(false)
      return
    }

    if (!supabase) { setLoading(false); return }

    supabase.from('treatment_plans').select('*').eq('share_token', shareToken).single().then(({ data }) => {
      if (data) {
        setPlan(data)
        supabase.from('patients').select('name, condition').eq('id', data.patient_id).single().then(({ data: pd }) => setPatient(pd))
        // Load compliance logs
        supabase.from('compliance_logs').select('exercise_title').eq('plan_id', data.id).then(({ data: logs }) => {
          if (logs) setCompleted(logs.map(l => l.exercise_title))
        })
      }
      setLoading(false)
    })
  }, [shareToken])

  const markDone = async title => {
    if (completed.includes(title)) return

    const next = [...completed, title]
    setCompleted(next)
    localStorage.setItem(`public-done-${shareToken}`, JSON.stringify(next))
    setJustDone(title)
    setTimeout(() => setJustDone(null), 2200)

    if (!supabase) return
    const { data: planData } = await supabase.from('treatment_plans').select('id').eq('share_token', shareToken).single()
    if (planData) {
      await supabase.from('compliance_logs').insert({ plan_id: planData.id, exercise_title: title })
    }
  }

  const getYoutubeId = url => {
    if (!url) return null
    const m = url.match(/(?:youtube\.com\/(?:[^/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?/\s]{11})/)
    return m ? m[1] : null
  }

  const toggleExpand = idx => setExpanded(prev => ({ ...prev, [idx]: !prev[idx] }))

  if (loading) return (
    <div style={{ minHeight: '100vh', background: '#F0F7F4', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 16 }}>
      <div style={{ width: 48, height: 48, borderRadius: '50%', border: '4px solid #C6E3D7', borderTopColor: '#0B6E4F', animation: 'spin 0.9s linear infinite' }} />
      <div style={{ fontSize: 18, color: '#4A7065' }}>লোড হচ্ছে…</div>
    </div>
  )

  if (!plan) return (
    <div style={{ minHeight: '100vh', background: '#F0F7F4', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
      <div style={{ textAlign: 'center', maxWidth: 340 }}>
        <div style={{ fontSize: 56, marginBottom: 16 }}>😕</div>
        <div style={{ fontSize: 22, fontWeight: 700, color: '#0F1A14', marginBottom: 10 }}>প্ল্যান পাওয়া যায়নি</div>
        <div style={{ fontSize: 17, color: '#4A7065', lineHeight: 1.6 }}>
          এই লিংকটি সঠিক নয় বা মেয়াদ শেষ হয়েছে। আপনার ফিজিওথেরাপিস্টের সাথে যোগাযোগ করুন।
        </div>
      </div>
    </div>
  )

  const exercises = plan.exercises || []
  const doneCount = completed.filter(t => exercises.some(e => e.title === t)).length
  const total = exercises.length
  const pct = total > 0 ? Math.round((doneCount / total) * 100) : 0
  const allDone = doneCount === total && total > 0

  return (
    <div style={{ minHeight: '100vh', background: '#F0F7F4', fontFamily: "'Noto Sans Bengali', 'Lexend', sans-serif" }}>
      {/* Header */}
      <div style={{ background: '#0B6E4F', padding: '20px 20px 28px', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', top: -30, right: -30, width: 140, height: 140, borderRadius: '50%', background: 'rgba(255,255,255,.08)' }} />
        <div style={{ position: 'absolute', bottom: -20, left: 20, width: 80, height: 80, borderRadius: '50%', background: 'rgba(255,255,255,.06)' }} />
        <div style={{ position: 'relative' }}>
          <div style={{ fontSize: 13, fontWeight: 600, color: 'rgba(255,255,255,.7)', letterSpacing: '.04em', marginBottom: 6 }}>PHYSIOLINK BD</div>
          <div style={{ fontSize: 26, fontWeight: 700, color: '#fff', lineHeight: 1.25, marginBottom: 6 }}>
            {patient?.name ? `${patient.name.split(' ')[0]}, আপনার ব্যায়াম পরিকল্পনা` : 'আপনার ব্যায়াম পরিকল্পনা'}
          </div>
          {patient?.condition && (
            <div style={{ fontSize: 15, color: 'rgba(255,255,255,.75)', marginBottom: 14 }}>{patient.condition}</div>
          )}

          {/* Progress ring / bar */}
          <div style={{ background: 'rgba(255,255,255,.2)', borderRadius: 999, height: 10, marginBottom: 8 }}>
            <div style={{ height: 10, borderRadius: 999, background: '#fff', width: `${pct}%`, transition: 'width 0.5s ease' }} />
          </div>
          <div style={{ fontSize: 15, color: 'rgba(255,255,255,.9)', fontWeight: 500 }}>
            {toBn(doneCount)} টির মধ্যে {toBn(total)} টি সম্পন্ন
          </div>
        </div>
      </div>

      {/* All done banner */}
      {allDone && (
        <div style={{ background: '#16A34A', padding: '18px 20px', display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'rgba(255,255,255,.25)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Check size={20} color="#fff" strokeWidth={3} />
          </div>
          <div>
            <div style={{ fontSize: 17, fontWeight: 700, color: '#fff' }}>অসাধারণ! সব ব্যায়াম সম্পন্ন! 🎉</div>
            <div style={{ fontSize: 14, color: 'rgba(255,255,255,.8)' }}>আজকের সব ব্যায়াম করে ফেলেছেন</div>
          </div>
        </div>
      )}

      {/* Goal banner */}
      {plan.assessment_data?.primary_goal && (
        <div style={{ margin: '20px 20px 0', background: '#fff', borderRadius: 16, padding: '16px 18px', borderLeft: '4px solid #0B6E4F' }}>
          <div style={{ fontSize: 12, fontWeight: 700, color: '#0B6E4F', textTransform: 'uppercase', letterSpacing: '.06em', marginBottom: 4 }}>আপনার লক্ষ্য</div>
          <div style={{ fontSize: 17, color: '#0F1A14', lineHeight: 1.5 }}>{plan.assessment_data.primary_goal}</div>
        </div>
      )}

      {/* Exercise list */}
      <div style={{ padding: '20px 20px 40px', display: 'flex', flexDirection: 'column', gap: 16 }}>
        {exercises.map((ex, i) => {
          const ytId = getYoutubeId(ex.youtube_url)
          const isDone = completed.includes(ex.title)
          const isJust = justDone === ex.title
          const isOpen = !!expanded[i]

          return (
            <div key={i} style={{ background: '#fff', borderRadius: 20, overflow: 'hidden', boxShadow: isDone ? '0 0 0 2px #16A34A' : '0 2px 12px rgba(15,26,20,.06)', transition: 'box-shadow 0.3s' }}>
              {/* Exercise header */}
              <div style={{ padding: '18px 18px 14px', display: 'flex', gap: 14, alignItems: 'flex-start' }}>
                {/* Number / check */}
                <div style={{ width: 44, height: 44, borderRadius: 14, flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', background: isDone ? '#DCFCE7' : '#EBF5F0', color: isDone ? '#16A34A' : '#0B6E4F', fontSize: isDone ? 0 : 18, fontWeight: 700 }}>
                  {isDone ? <Check size={22} strokeWidth={3} /> : toBn(i + 1)}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 19, fontWeight: 700, color: isDone ? '#6B7280' : '#0F1A14', lineHeight: 1.3, textDecoration: isDone ? 'line-through' : 'none' }}>{ex.title}</div>
                  {/* Sets × Reps — big */}
                  <div style={{ marginTop: 8, display: 'flex', gap: 10 }}>
                    <div style={{ background: '#EBF5F0', borderRadius: 10, padding: '6px 14px', fontSize: 16, fontWeight: 700, color: '#0B6E4F' }}>
                      {toBn(ex.assigned_sets || ex.default_sets)} সেট
                    </div>
                    <div style={{ background: '#EBF5F0', borderRadius: 10, padding: '6px 14px', fontSize: 16, fontWeight: 700, color: '#0B6E4F' }}>
                      {toBn(ex.assigned_reps || ex.default_reps)} বার
                    </div>
                  </div>
                </div>
              </div>

              {/* Description */}
              {ex.description && (
                <div style={{ padding: '0 18px 14px', fontSize: 15, color: '#4A7065', lineHeight: 1.6 }}>{ex.description}</div>
              )}

              {(ex.starting_position || (Array.isArray(ex.steps) && ex.steps.length > 0) || ex.precautions) && (
                <div style={{ padding: '0 18px 16px', color: '#0F1A14' }}>
                  {ex.starting_position && (
                    <div style={{ background: '#F0F7F4', borderRadius: 12, padding: '12px 14px', marginBottom: 12 }}>
                      <div style={{ fontSize: 12, fontWeight: 800, color: '#0B6E4F', textTransform: 'uppercase', letterSpacing: '.06em', marginBottom: 4 }}>শুরুর অবস্থান</div>
                      <div style={{ fontSize: 15, lineHeight: 1.55 }}>{ex.starting_position}</div>
                    </div>
                  )}
                  {Array.isArray(ex.steps) && ex.steps.length > 0 && (
                    <ol style={{ margin: 0, paddingLeft: 22, fontSize: 15, lineHeight: 1.6 }}>
                      {ex.steps.map((step, stepIndex) => (
                        <li key={stepIndex} style={{ marginBottom: 6 }}>{step}</li>
                      ))}
                    </ol>
                  )}
                  {ex.precautions && (
                    <div style={{ marginTop: 12, background: '#FFF7ED', borderRadius: 12, padding: '12px 14px', color: '#7C2D12', fontSize: 15, lineHeight: 1.55 }}>
                      <strong>সতর্কতা: </strong>{ex.precautions}
                    </div>
                  )}
                </div>
              )}

              {/* YouTube expand toggle */}
              {ytId && (
                <div>
                  <button
                    onClick={() => toggleExpand(i)}
                    style={{ width: '100%', padding: '12px 18px', background: '#F0F7F4', border: 'none', borderTop: '1px solid #E2EDE9', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'space-between', color: '#0B6E4F', fontSize: 15, fontWeight: 600 }}
                  >
                    <span>▶ ভিডিও দেখুন</span>
                    {isOpen ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                  </button>
                  {isOpen && (
                    <div style={{ aspectRatio: '16/9', background: '#000' }}>
                      <iframe
                        width="100%"
                        height="100%"
                        src={`https://www.youtube.com/embed/${ytId}?rel=0`}
                        title={ex.title}
                        frameBorder="0"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                        style={{ display: 'block', width: '100%', height: '100%' }}
                      />
                    </div>
                  )}
                </div>
              )}

              {/* Mark as done */}
              <div style={{ padding: '14px 18px 18px', borderTop: '1px solid #E2EDE9', background: isDone ? '#F0FDF4' : '#fff' }}>
                <button
                  onClick={() => markDone(ex.title)}
                  disabled={isDone}
                  style={{
                    width: '100%', height: 58, borderRadius: 16, border: 'none', cursor: isDone ? 'default' : 'pointer',
                    fontSize: 18, fontWeight: 700,
                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10,
                    transition: 'all 0.2s',
                    background: isJust ? '#16A34A' : isDone ? '#DCFCE7' : '#0B6E4F',
                    color: isDone ? '#16A34A' : '#fff',
                    boxShadow: isDone ? 'none' : '0 4px 16px rgba(11,110,79,.3)',
                    transform: isDone ? 'none' : undefined,
                  }}
                  onMouseDown={e => { if (!isDone) e.currentTarget.style.transform = 'scale(0.97)' }}
                  onMouseUp={e => { e.currentTarget.style.transform = 'scale(1)' }}
                  onTouchStart={e => { if (!isDone) e.currentTarget.style.transform = 'scale(0.97)' }}
                  onTouchEnd={e => { e.currentTarget.style.transform = 'scale(1)' }}
                >
                  {isJust ? (
                    <><Check size={24} strokeWidth={3} /> চমৎকার! সম্পন্ন হয়েছে! 🎉</>
                  ) : isDone ? (
                    <><Check size={24} strokeWidth={3} /> সম্পন্ন হয়েছে ✓</>
                  ) : (
                    <>✓ সম্পন্ন করেছি</>
                  )}
                </button>
              </div>
            </div>
          )
        })}
      </div>

      {/* Footer */}
      <div style={{ textAlign: 'center', padding: '0 20px 48px' }}>
        <div style={{ fontSize: 15, color: '#4A7065', lineHeight: 1.7 }}>
          💪 নিয়মিত ব্যায়াম করুন — সুস্থতার চাবিকাঠি
        </div>
        <div style={{ marginTop: 12, fontSize: 13, color: '#8FAD9F' }}>PhysioLink BD — আপনার সুস্বাস্থ্য আমাদের লক্ষ্য</div>
        <div style={{ marginTop: 4, fontSize: 12, color: '#A8BFB8' }}>
          {new Date(plan.created_at).toLocaleDateString('bn-BD', { day: 'numeric', month: 'long', year: 'numeric' })}
        </div>
      </div>

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>
    </div>
  )
}

export default PublicPlanView
