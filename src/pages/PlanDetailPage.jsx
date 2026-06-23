import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Copy, Check, Play, FileText } from 'lucide-react'
import QRCode from 'qrcode'
import { supabase } from '../lib/supabase'
import { useAuth } from '../hooks/useAuth'
import { usePatients } from '../hooks/usePatients'
import { useTheme, toBn } from '../hooks/useTheme'
import { useIsDesktop, useIsWide } from '../hooks/useMediaQuery'
import AppShell from '../components/layout/AppShell'
import Card from '../components/ui/Card'
import Button from '../components/ui/Button'

const WhatsAppIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3.5 20.5l1.3-4.6a8.5 8.5 0 111 .7z" />
    <path d="M9 10c.3 1 1 2.3 2 3.3 1 1 2.2 1.5 3.2 1.8l.9-.9c.3-.3.7-.3 1 0l1.2.7c.3.2.4.6.2.9l-.7.9c-.6.8-1.7.9-2.8.6-1.5-.4-3.1-1.4-4.3-2.7C8.3 13.3 7.4 11.7 7 10.2c-.3-1 0-2 .7-2.6l.8-.7c.3-.2.7-.1.9.2l.7 1.2c.2.3.2.7-.1 1L9 9.5c-.1.2-.1.4 0 .5z" fill="currentColor" />
  </svg>
)

const PlanDetailPage = () => {
  const { shareToken } = useParams()
  const navigate = useNavigate()
  const { isDemo } = useAuth()
  const { patients } = usePatients()
  const { lang } = useTheme()
  const isDesktop = useIsDesktop()
  const isWide = useIsWide()
  const [plan, setPlan] = useState(null)
  const [patient, setPatient] = useState(null)
  const [loading, setLoading] = useState(true)
  const [copied, setCopied] = useState(false)
  const [qrDataUrl, setQrDataUrl] = useState('')

  useEffect(() => {
    if (isDemo) {
      const raw = localStorage.getItem(`demo-plan-${shareToken}`)
      if (raw) {
        const p = JSON.parse(raw)
        setPlan(p)
        setPatient(patients.find(pt => pt.id === p.patient_id) || null)
      }
      setLoading(false)
    } else {
      supabase?.from('treatment_plans').select('*').eq('share_token', shareToken).single().then(({ data }) => {
        if (data) {
          setPlan(data)
          supabase.from('patients').select('*').eq('id', data.patient_id).single().then(({ data: pd }) => setPatient(pd))
        }
        setLoading(false)
      })
    }
  }, [shareToken, isDemo, patients])

  const patientPlanUrl = `${window.location.origin}/view/${shareToken}`
  const shareUrl = (() => {
    if (!isDemo || !plan) return patientPlanUrl
    const payload = JSON.stringify({
      exercises: plan.exercises,
      assessment_data: plan.assessment_data,
      created_at: plan.created_at,
      patient_name: patient?.name,
      patient_condition: patient?.condition,
    })
    return `${patientPlanUrl}?d=${btoa(payload)}`
  })()
  const waMsg = lang === 'bn'
    ? `আসসালামু আলাইকুম। আপনার ফিজিওথেরাপি ব্যায়াম পরিকল্পনা এখানে: ${shareUrl}`
    : `Hi, your physiotherapy exercise plan is ready: ${shareUrl}`

  const shareOnWhatsApp = () => window.open(`https://wa.me/?text=${encodeURIComponent(waMsg)}`, '_blank')
  const copyLink = () => { navigator.clipboard.writeText(shareUrl); setCopied(true); setTimeout(() => setCopied(false), 1500) }
  const exportPrescription = () => window.print()

  useEffect(() => {
    QRCode.toDataURL(patientPlanUrl, {
      errorCorrectionLevel: 'M',
      margin: 1,
      width: 180,
      color: { dark: '#0f172a', light: '#ffffff' },
    }).then(setQrDataUrl).catch(() => setQrDataUrl(''))
  }, [patientPlanUrl])

  if (loading) return (
    <div style={{ minHeight: '100vh', background: 'var(--color-bg)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ width: 32, height: 32, borderRadius: '50%', border: '3px solid var(--color-primary-soft)', borderTopColor: 'var(--color-primary)', animation: 'spin 0.8s linear infinite' }} />
    </div>
  )

  if (!plan) return (
    <div style={{ minHeight: '100vh', background: 'var(--color-bg)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <p style={{ color: 'var(--color-text-muted)' }}>{lang === 'bn' ? 'প্ল্যান পাওয়া যায়নি' : 'Plan not found'}</p>
    </div>
  )

  const exercises = plan.exercises || []

  const headerCard = (
    <div style={{ marginBottom: 20 }}>
      <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: '.05em', marginBottom: 4 }}>
        {lang === 'bn' ? 'প্ল্যান' : 'Plan'} · {new Date(plan.created_at).toLocaleDateString(lang === 'bn' ? 'bn-BD' : 'en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
      </div>
      <div style={{ fontSize: 24, fontWeight: 600, color: 'var(--color-text)', letterSpacing: '-0.025em', lineHeight: 1.2 }}>
        {patient?.name || (lang === 'bn' ? 'অজানা রোগী' : 'Unknown patient')}
      </div>
      <div style={{ fontSize: 13, color: 'var(--color-text-muted)', marginTop: 4 }}>
        {patient?.condition && `${patient.condition} · `}
        {lang === 'bn' ? `${toBn(exercises.length)}টি ব্যায়াম` : `${exercises.length} exercises`}
      </div>
    </div>
  )

  const shareCard = (
    <Card padding="none" style={{ overflow: 'hidden' }}>
      <div style={{ padding: 16, background: `color-mix(in oklab, var(--color-whatsapp) 10%, var(--color-surface))`, borderBottom: '1px solid var(--color-border)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
          <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'var(--color-whatsapp)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff' }}>
            <WhatsAppIcon />
          </div>
          <div>
            <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--color-text)' }}>{lang === 'bn' ? 'হোয়াটসঅ্যাপ বার্তা' : 'WhatsApp preview'}</div>
            {patient && <div style={{ fontSize: 11, color: 'var(--color-text-muted)' }}>{patient.name} · {patient.phone}</div>}
          </div>
        </div>
        <div style={{ background: 'var(--color-surface)', borderRadius: 10, padding: 12, fontSize: 13, color: 'var(--color-text)', lineHeight: 1.5, border: '1px solid var(--color-border)' }}>
          {lang === 'bn' ? 'আসসালামু আলাইকুম। আপনার ফিজিওথেরাপি ব্যায়াম পরিকল্পনা এখানে:' : 'Hi, your physiotherapy exercise plan is ready:'}
          <div style={{ marginTop: 6, color: 'var(--color-primary)', fontWeight: 500, wordBreak: 'break-all' }}>{shareUrl}</div>
        </div>
      </div>
      <div style={{ padding: 12, display: 'flex', gap: 8 }}>
        <Button full size="md" onClick={shareOnWhatsApp} style={{ background: 'var(--color-whatsapp)', color: '#052E16', border: 'none' }}>
          <WhatsAppIcon />{lang === 'bn' ? 'হোয়াটসঅ্যাপে শেয়ার' : 'Share'}
        </Button>
        <Button variant="outline" size="md" icon={copied ? Check : Copy} onClick={copyLink}>
          {copied ? (lang === 'bn' ? 'হয়েছে' : 'Copied') : (lang === 'bn' ? 'কপি' : 'Copy')}
        </Button>
        <Button variant="outline" size="md" icon={FileText} onClick={exportPrescription}>
          PDF
        </Button>
      </div>
    </Card>
  )

  const exercisesList = (
    <>
      <div style={{ fontSize: 16, fontWeight: 600, color: 'var(--color-text)', marginBottom: 12, letterSpacing: '-0.015em' }}>
        {lang === 'bn' ? 'ব্যায়ামসমূহ' : 'Exercises'}
      </div>
      <div style={{
        display: 'grid',
        gridTemplateColumns: isDesktop && !isWide ? '1fr 1fr' : '1fr',
        gap: 8,
      }}>
        {exercises.map((e, i) => (
          <Card key={e.id || i} padding="sm">
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <div style={{ width: 30, height: 30, borderRadius: 999, flexShrink: 0, background: 'var(--color-primary-soft)', color: 'var(--color-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}>
                {lang === 'bn' ? toBn(i + 1) : i + 1}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--color-text)', letterSpacing: '-0.01em' }}>{e.title}</div>
                <div style={{ fontSize: 12, color: 'var(--color-text-muted)', marginTop: 2 }}>
                  {lang === 'bn'
                    ? `${e.assigned_sets || e.default_sets} সেট × ${e.assigned_reps || e.default_reps} বার`
                    : `${e.assigned_sets || e.default_sets}×${e.assigned_reps || e.default_reps}`}
                  {e.description && ` · ${e.description}`}
                </div>
              </div>
              <div style={{ width: 32, height: 32, borderRadius: 8, background: 'var(--color-surface-muted)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--color-text-muted)' }}>
                <Play size={12} />
              </div>
            </div>
          </Card>
        ))}
      </div>
    </>
  )

  const prescriptionPrint = (
    <div className="prescription-print-sheet">
      <div className="prescription-header">
        <div>
          <div className="prescription-brand">PhysioLink BD</div>
          <h1>Physiotherapy Prescription</h1>
        </div>
        <div className="prescription-date">
          {new Date(plan.created_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
        </div>
      </div>

      <section className="prescription-section">
        <h2>Patient</h2>
        <div className="prescription-grid">
          <div>
            <span>Name</span>
            <strong>{patient?.name || 'Unknown patient'}</strong>
          </div>
          <div>
            <span>Phone</span>
            <strong>{patient?.phone || '-'}</strong>
          </div>
          <div>
            <span>Condition</span>
            <strong>{patient?.condition || '-'}</strong>
          </div>
          <div>
            <span>Pain level</span>
            <strong>{plan.assessment_data?.pain_level ?? '-'}/10</strong>
          </div>
        </div>
        {(plan.assessment_data?.goals || plan.assessment_data?.primary_goal) && (
          <div className="prescription-note">
            <span>Goal</span>
            <p>{plan.assessment_data.goals || plan.assessment_data.primary_goal}</p>
          </div>
        )}
      </section>

      <section className="prescription-section prescription-qr">
        <div>
          <h2>Patient QR Code</h2>
          <p>Scan to open the live exercise plan with videos and completion tracking.</p>
        </div>
        {qrDataUrl && <img src={qrDataUrl} alt="QR code for patient exercise plan" />}
      </section>

      <section className="prescription-section">
        <h2>Exercise Plan</h2>
        <table>
          <thead>
            <tr>
              <th>#</th>
              <th>Exercise</th>
              <th>Sets</th>
              <th>Reps</th>
              <th>How to do it</th>
            </tr>
          </thead>
          <tbody>
            {exercises.map((e, i) => (
              <tr key={e.id || i}>
                <td>{i + 1}</td>
                <td>{e.title}</td>
                <td>{e.assigned_sets || e.default_sets || '-'}</td>
                <td>{e.assigned_reps || e.default_reps || '-'}</td>
                <td>
                  {e.description && <p>{e.description}</p>}
                  {e.starting_position && <p><strong>Start:</strong> {e.starting_position}</p>}
                  {Array.isArray(e.steps) && e.steps.length > 0 && (
                    <ol>
                      {e.steps.map((step, stepIndex) => <li key={stepIndex}>{step}</li>)}
                    </ol>
                  )}
                  {e.precautions && <p><strong>Care:</strong> {e.precautions}</p>}
                  {!e.description && !e.starting_position && (!Array.isArray(e.steps) || e.steps.length === 0) && !e.precautions && '-'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <div className="prescription-footer">
        <div>
          <span>Therapist signature</span>
          <strong>________________________</strong>
        </div>
        <div>Generated by PhysioLink BD</div>
      </div>
    </div>
  )

  return (
    <AppShell
      title={isDesktop ? (lang === 'bn' ? 'চিকিৎসা পরিকল্পনা' : 'Treatment plan') : undefined}
      subtitle={isDesktop ? (patient?.name || '') : undefined}
      onBack={() => navigate(patient ? `/patients/${patient.id}` : '/patients')}
      mobileHeader={!isDesktop}
    >
      {prescriptionPrint}
      {!isDesktop && headerCard}

      <div style={{
        display: 'grid',
        gridTemplateColumns: isWide ? '1fr 1.4fr' : '1fr',
        gap: isDesktop ? 20 : 16,
      }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: isDesktop ? 16 : 12 }}>
          {isDesktop && headerCard}
          {shareCard}
        </div>
        <div>
          {exercisesList}
        </div>
      </div>
      <style>{`
        .prescription-print-sheet {
          display: none;
        }

        @media print {
          @page {
            size: A4;
            margin: 14mm;
          }

          body {
            background: #fff !important;
          }

          body * {
            visibility: hidden !important;
          }

          .prescription-print-sheet,
          .prescription-print-sheet * {
            visibility: visible !important;
          }

          .prescription-print-sheet {
            display: block;
            position: absolute;
            inset: 0 auto auto 0;
            width: 100%;
            color: #111827;
            font-family: Lexend, Arial, sans-serif;
          }

          .prescription-header {
            display: flex;
            justify-content: space-between;
            gap: 24px;
            border-bottom: 2px solid #0d7ff2;
            padding-bottom: 18px;
            margin-bottom: 22px;
          }

          .prescription-brand {
            color: #0d7ff2;
            font-size: 12px;
            font-weight: 800;
            letter-spacing: .12em;
            text-transform: uppercase;
          }

          .prescription-header h1 {
            margin: 6px 0 0;
            font-size: 26px;
            line-height: 1.2;
          }

          .prescription-date {
            color: #475569;
            font-size: 13px;
            white-space: nowrap;
          }

          .prescription-section {
            break-inside: avoid;
            margin-bottom: 22px;
          }

          .prescription-section h2 {
            margin: 0 0 10px;
            color: #0f172a;
            font-size: 14px;
            letter-spacing: .08em;
            text-transform: uppercase;
          }

          .prescription-grid {
            display: grid;
            grid-template-columns: repeat(2, 1fr);
            gap: 12px;
          }

          .prescription-grid div,
          .prescription-note {
            border: 1px solid #cbd5e1;
            border-radius: 8px;
            padding: 10px 12px;
          }

          .prescription-grid span,
          .prescription-note span,
          .prescription-footer span {
            display: block;
            margin-bottom: 4px;
            color: #64748b;
            font-size: 11px;
            font-weight: 700;
            letter-spacing: .05em;
            text-transform: uppercase;
          }

          .prescription-grid strong {
            font-size: 14px;
          }

          .prescription-note {
            margin-top: 12px;
          }

          .prescription-note p {
            margin: 0;
            font-size: 13px;
            line-height: 1.5;
          }

          .prescription-qr {
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 18px;
            border: 1px solid #cbd5e1;
            border-radius: 10px;
            padding: 14px 16px;
          }

          .prescription-qr h2 {
            margin-bottom: 6px;
          }

          .prescription-qr p {
            max-width: 360px;
            margin: 0;
            color: #475569;
            font-size: 13px;
            line-height: 1.5;
          }

          .prescription-qr img {
            width: 112px;
            height: 112px;
            flex: 0 0 auto;
          }

          .prescription-section table {
            width: 100%;
            border-collapse: collapse;
            font-size: 12px;
          }

          .prescription-section th,
          .prescription-section td {
            border: 1px solid #cbd5e1;
            padding: 9px 8px;
            text-align: left;
            vertical-align: top;
          }

          .prescription-section th {
            background: #eef6ff;
            color: #0f172a;
            font-size: 11px;
            letter-spacing: .04em;
            text-transform: uppercase;
          }

          .prescription-section td p {
            margin: 0 0 6px;
            line-height: 1.45;
          }

          .prescription-section td p:last-child {
            margin-bottom: 0;
          }

          .prescription-section td ol {
            margin: 6px 0;
            padding-left: 18px;
          }

          .prescription-section td li {
            margin-bottom: 3px;
            line-height: 1.4;
          }

          .prescription-section th:first-child,
          .prescription-section td:first-child,
          .prescription-section th:nth-child(3),
          .prescription-section td:nth-child(3),
          .prescription-section th:nth-child(4),
          .prescription-section td:nth-child(4) {
            width: 52px;
            text-align: center;
          }

          .prescription-footer {
            display: flex;
            justify-content: space-between;
            align-items: end;
            gap: 24px;
            border-top: 1px solid #cbd5e1;
            padding-top: 22px;
            margin-top: 34px;
            color: #64748b;
            font-size: 12px;
          }

          .prescription-footer strong {
            color: #111827;
            font-size: 14px;
            font-weight: 500;
          }
        }
      `}</style>
    </AppShell>
  )
}

export default PlanDetailPage
