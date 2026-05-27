import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus, Users, TrendingUp, Target, Calendar, FlaskConical, ArrowRight, Activity, Clock } from 'lucide-react'
import { useAuth } from '../hooks/useAuth'
import { usePatients } from '../hooks/usePatients'
import { useDashboardStats } from '../hooks/useDashboardStats'
import { useTheme, toBn, numFmt } from '../hooks/useTheme'
import { useIsDesktop, useIsWide } from '../hooks/useMediaQuery'
import AppShell from '../components/layout/AppShell'
import Card from '../components/ui/Card'
import Avatar from '../components/ui/Avatar'
import Progress from '../components/ui/Progress'
import Sparkline from '../components/ui/Sparkline'

const greetKey = () => {
  const h = new Date().getHours()
  if (h < 12) return { en: 'Good morning',   bn: 'শুভ সকাল' }
  if (h < 17) return { en: 'Good afternoon', bn: 'শুভ অপরাহ্ণ' }
  return            { en: 'Good evening',    bn: 'শুভ সন্ধ্যা' }
}

// Day-of-week initials indexed by Date.getDay() (0=Sun … 6=Sat).
const DAY_INITIALS = { en: ['S','M','T','W','T','F','S'], bn: ['র','সো','ম','ব','বৃ','শু','শ'] }

// Real signups for the trailing 7 days (oldest → today), plus matching labels.
const buildWeekly = (patients, lang) => {
  const days = []
  for (let i = 6; i >= 0; i--) {
    const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - i)
    days.push(d)
  }
  const sameDay = (a, b) => a.toDateString() === b.toDateString()
  const counts = days.map(d => patients.filter(p => sameDay(new Date(p.created_at), d)).length)
  const labels = days.map(d => DAY_INITIALS[lang][d.getDay()])
  return { counts, labels }
}

const UPCOMING = [
  { time: '09:00', name: 'Kamal Hossain',  type: { en: 'Assessment', bn: 'মূল্যায়ন' } },
  { time: '10:30', name: 'Rina Akter',     type: { en: 'Follow-up',  bn: 'ফলো-আপ' } },
  { time: '14:00', name: 'Sabbir Ahmed',   type: { en: 'Follow-up',  bn: 'ফলো-আপ' } },
]

const Dashboard = () => {
  const navigate = useNavigate()
  const { profile, isDemo } = useAuth()
  const { patients } = usePatients()
  const { compliance, activePlans } = useDashboardStats(patients)
  const { lang } = useTheme()
  const isDesktop = useIsDesktop()
  const isWide = useIsWide()
  const [anim, setAnim] = useState({ t: 0, p: 0, c: 0 })

  const today = new Date().toDateString()
  const todayCount = patients.filter(p => new Date(p.created_at).toDateString() === today).length

  const { counts: weeklyNew, labels: wl } = buildWeekly(patients, lang)
  const weekTotal = weeklyNew.reduce((a, b) => a + b, 0)

  useEffect(() => {
    const target = { t: patients.length, p: activePlans, c: compliance }
    const dur = 700, start = performance.now()
    let raf
    const step = now => {
      const e = 1 - Math.pow(1 - Math.min(1, (now - start) / dur), 3)
      setAnim({ t: Math.round(target.t * e), p: Math.round(target.p * e), c: Math.round(target.c * e) })
      if (e < 1) raf = requestAnimationFrame(step)
    }
    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
  }, [patients.length, activePlans, compliance])

  const greet = greetKey()
  const firstName = profile?.full_name?.split(' ')[0] || (lang === 'bn' ? 'ডাক্তার' : 'Doctor')

  const dateStr = lang === 'bn'
    ? new Date().toLocaleDateString('bn-BD', { weekday: 'long', day: 'numeric', month: 'long' })
    : new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })

  const stats = [
    { label: lang === 'bn' ? 'মোট রোগী'      : 'Total patients',   val: numFmt(lang, anim.t), icon: Users,       accent: 'var(--color-primary)' },
    { label: lang === 'bn' ? 'সক্রিয় প্ল্যান' : 'Active plans',      val: numFmt(lang, anim.p), icon: TrendingUp,  accent: 'var(--color-info)' },
    { label: lang === 'bn' ? 'অনুসরণ'         : 'Compliance',        val: `${numFmt(lang, anim.c)}%`, icon: Target, accent: 'var(--color-primary)', prog: anim.c },
    { label: lang === 'bn' ? 'আজ নতুন'        : "Today's new",       val: numFmt(lang, todayCount), icon: Calendar, accent: 'var(--color-warning)' },
  ]

  return (
    <AppShell
      title={isDesktop ? `${greet[lang]}, ${firstName}` : undefined}
      subtitle={isDesktop ? dateStr : undefined}
      headerRight={isDesktop ? (
        <button
          onClick={() => navigate('/patients')}
          style={{
            height: 38, padding: '0 14px', borderRadius: 11,
            background: 'var(--color-primary)', color: '#fff', border: 'none',
            fontSize: 13, fontWeight: 600, cursor: 'pointer',
            display: 'flex', alignItems: 'center', gap: 6, outline: 'none',
            boxShadow: '0 4px 12px color-mix(in oklab, var(--color-primary) 28%, transparent)',
          }}
        >
          <Plus size={15} />{lang === 'bn' ? 'নতুন রোগী' : 'New patient'}
        </button>
      ) : null}
    >
      {isDemo && (
        <div style={{
          display: 'flex', alignItems: 'center', gap: 10, padding: '10px 14px',
          background: 'color-mix(in oklab, var(--color-primary) 10%, var(--color-surface))',
          border: '1px solid var(--color-border)', borderRadius: 12, marginBottom: 16,
        }}>
          <FlaskConical size={18} style={{ color: 'var(--color-primary)', flexShrink: 0 }} />
          <div>
            <p style={{ fontSize: 13, fontWeight: 600, color: 'var(--color-text)' }}>{lang === 'bn' ? 'ডেমো মোড' : 'Demo Mode'}</p>
            <p style={{ fontSize: 12, color: 'var(--color-text-muted)' }}>{lang === 'bn' ? 'ডেটা সাময়িক' : 'Data is local and temporary'}</p>
          </div>
        </div>
      )}

      {/* Mobile-only greeting (desktop puts it in header) */}
      {!isDesktop && (
        <div style={{ marginBottom: 18 }}>
          <div style={{ fontSize: 11, fontWeight: 500, color: 'var(--color-text-muted)', letterSpacing: '.04em', textTransform: 'uppercase', marginBottom: 2 }}>
            {dateStr}
          </div>
          <div style={{ fontSize: 22, fontWeight: 600, color: 'var(--color-text)', letterSpacing: '-0.025em', lineHeight: 1.2 }}>
            {greet[lang]}, <span style={{ color: 'var(--color-primary)' }}>{firstName}</span>
          </div>
        </div>
      )}

      {/* Stats grid — 2 cols mobile, 4 cols desktop */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: isDesktop ? 'repeat(4, 1fr)' : '1fr 1fr',
        gap: isDesktop ? 14 : 10,
        marginBottom: isDesktop ? 22 : 14,
      }}>
        {stats.map((s, i) => {
          const Icon = s.icon
          return (
            <Card key={i} padding={isDesktop ? 'md' : 'sm'}>
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
                <div style={{
                  width: isDesktop ? 36 : 28, height: isDesktop ? 36 : 28, borderRadius: 10,
                  marginBottom: isDesktop ? 14 : 10,
                  background: `color-mix(in oklab, ${s.accent} 12%, var(--color-surface))`, color: s.accent,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>
                  <Icon size={isDesktop ? 18 : 15} />
                </div>
              </div>
              <div style={{ fontSize: isDesktop ? 28 : 22, fontWeight: 600, color: 'var(--color-text)', letterSpacing: '-0.02em', fontVariantNumeric: 'tabular-nums', lineHeight: 1 }}>{s.val}</div>
              <div style={{ fontSize: isDesktop ? 12 : 11, fontWeight: 500, color: 'var(--color-text-muted)', marginTop: 6 }}>{s.label}</div>
              {s.prog !== undefined && <div style={{ marginTop: 10 }}><Progress value={s.prog} height={4} color={s.accent} /></div>}
            </Card>
          )
        })}
      </div>

      {/* Two-column area on lg+ */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: isWide ? '1.5fr 1fr' : '1fr',
        gap: isDesktop ? 18 : 14,
      }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: isDesktop ? 18 : 14 }}>
          {/* Sparkline card */}
          <Card padding={isDesktop ? 'md' : 'md'} style={{ overflow: 'hidden' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 14 }}>
              <div>
                <div style={{ fontSize: 11, fontWeight: 500, color: 'var(--color-text-muted)', letterSpacing: '.03em', textTransform: 'uppercase' }}>
                  {lang === 'bn' ? 'সাপ্তাহিক কার্যকলাপ' : 'Weekly activity'}
                </div>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, marginTop: 4 }}>
                  <span style={{ fontSize: isDesktop ? 36 : 32, fontWeight: 600, color: 'var(--color-text)', letterSpacing: '-0.03em', fontVariantNumeric: 'tabular-nums' }}>
                    {numFmt(lang, weekTotal)}
                  </span>
                  <span style={{ fontSize: 13, color: 'var(--color-text-muted)' }}>{lang === 'bn' ? 'নতুন রোগী এই সপ্তাহ' : 'new patients this week'}</span>
                </div>
              </div>
            </div>
            <Sparkline data={weeklyNew} width={isDesktop ? 900 : 560} height={isDesktop ? 80 : 52} id="weekly" />
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 8 }}>
              {wl.map((l, i) => (
                <span key={i} style={{ fontSize: 10, fontWeight: 600, color: i === wl.length - 1 ? 'var(--color-primary)' : 'var(--color-text-faint)', letterSpacing: '.02em' }}>{l}</span>
              ))}
            </div>
          </Card>

          {/* Recent patients */}
          {patients.length > 0 && (
            <section>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                <span style={{ fontSize: isDesktop ? 16 : 15, fontWeight: 600, color: 'var(--color-text)', letterSpacing: '-0.015em' }}>
                  {lang === 'bn' ? 'সাম্প্রতিক রোগী' : 'Recent patients'}
                </span>
                <button onClick={() => navigate('/patients')} style={{ fontSize: 12, fontWeight: 600, color: 'var(--color-primary)', background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4 }}>
                  {lang === 'bn' ? 'সব দেখুন' : 'See all'} <ArrowRight size={12} />
                </button>
              </div>
              <div style={{
                display: 'grid',
                gridTemplateColumns: isDesktop && !isWide ? '1fr 1fr' : '1fr',
                gap: 8,
              }}>
                {patients.slice(0, isDesktop ? 6 : 3).map(p => (
                  <Card key={p.id} padding="sm" onClick={() => navigate(`/patients/${p.id}`)}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <Avatar name={p.name} size={40} />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--color-text)', letterSpacing: '-0.01em' }}>{p.name}</div>
                        <div style={{ fontSize: 12, color: 'var(--color-text-muted)', marginTop: 2 }}>{p.condition || p.phone}</div>
                      </div>
                      <ArrowRight size={16} style={{ color: 'var(--color-text-faint)' }} />
                    </div>
                  </Card>
                ))}
              </div>
            </section>
          )}
        </div>

        {/* Right rail (only lg+) — upcoming + quick actions */}
        {isWide && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            <Card padding="md">
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
                <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--color-text)', display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Clock size={15} style={{ color: 'var(--color-primary)' }} />
                  {lang === 'bn' ? 'আজকের সূচি' : 'Today’s schedule'}
                </div>
                <button onClick={() => navigate('/appointments')} style={{ fontSize: 11, fontWeight: 600, color: 'var(--color-primary)', background: 'none', border: 'none', cursor: 'pointer' }}>
                  {lang === 'bn' ? 'সব' : 'All'}
                </button>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {UPCOMING.map((u, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <div style={{
                      minWidth: 52, padding: '6px 0', textAlign: 'center', borderRadius: 8,
                      background: 'var(--color-surface-muted)', fontSize: 12, fontWeight: 700, color: 'var(--color-text)',
                      fontVariantNumeric: 'tabular-nums',
                    }}>{u.time}</div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--color-text)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{u.name}</div>
                      <div style={{ fontSize: 11, color: 'var(--color-text-muted)' }}>{u.type[lang]}</div>
                    </div>
                  </div>
                ))}
              </div>
            </Card>

            <Card padding="md">
              <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--color-text)', marginBottom: 12, display: 'flex', alignItems: 'center', gap: 8 }}>
                <Activity size={15} style={{ color: 'var(--color-info)' }} />
                {lang === 'bn' ? 'দ্রুত ক্রিয়া' : 'Quick actions'}
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {[
                  { icon: Plus,  label: lang === 'bn' ? 'নতুন মূল্যায়ন' : 'New assessment', accent: 'var(--color-primary)', path: '/patients' },
                  { icon: Users, label: lang === 'bn' ? 'রোগী যোগ'       : 'Add patient',     accent: 'var(--color-info)',    path: '/patients' },
                  { icon: Activity, label: lang === 'bn' ? 'ব্যায়াম যোগ' : 'Add exercise', accent: 'var(--color-warning)', path: '/exercises' },
                ].map((a, i) => {
                  const Icon = a.icon
                  return (
                    <button key={i} onClick={() => navigate(a.path)} style={{
                      display: 'flex', alignItems: 'center', gap: 10,
                      padding: '10px 12px', borderRadius: 10,
                      border: '1px solid var(--color-border)',
                      background: 'var(--color-surface)', cursor: 'pointer', outline: 'none', textAlign: 'left',
                    }}>
                      <div style={{
                        width: 32, height: 32, borderRadius: 9,
                        background: `color-mix(in oklab, ${a.accent} 14%, var(--color-surface))`, color: a.accent,
                        display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                      }}>
                        <Icon size={15} />
                      </div>
                      <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--color-text)' }}>{a.label}</span>
                      <ArrowRight size={14} style={{ color: 'var(--color-text-faint)', marginLeft: 'auto' }} />
                    </button>
                  )
                })}
              </div>
            </Card>
          </div>
        )}
      </div>

      {/* Mobile-only quick actions block (desktop has it in right rail) */}
      {!isDesktop && (
        <section style={{ marginTop: 20 }}>
          <div style={{ fontSize: 15, fontWeight: 600, color: 'var(--color-text)', letterSpacing: '-0.015em', marginBottom: 10 }}>
            {lang === 'bn' ? 'দ্রুত ক্রিয়া' : 'Quick actions'}
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            {[
              { icon: Plus,  label: lang === 'bn' ? 'নতুন মূল্যায়ন' : 'New assessment', accent: 'var(--color-primary)', path: '/patients' },
              { icon: Users, label: lang === 'bn' ? 'রোগী যোগ'       : 'Add patient',     accent: 'var(--color-info)',    path: '/patients' },
            ].map((a, i) => {
              const Icon = a.icon
              return (
                <Card key={i} padding="sm" onClick={() => navigate(a.path)}>
                  <div style={{ width: 32, height: 32, borderRadius: 10, marginBottom: 10, background: `color-mix(in oklab, ${a.accent} 14%, var(--color-surface))`, color: a.accent, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Icon size={17} />
                  </div>
                  <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--color-text)', letterSpacing: '-0.01em' }}>{a.label}</div>
                </Card>
              )
            })}
          </div>
        </section>
      )}
    </AppShell>
  )
}

export default Dashboard
