import { useState } from 'react'
import { Plus } from 'lucide-react'
import { useTheme, toBn, numFmt } from '../hooks/useTheme'
import { usePatients } from '../hooks/usePatients'
import { useIsDesktop, useIsWide } from '../hooks/useMediaQuery'
import AppShell from '../components/layout/AppShell'
import Card from '../components/ui/Card'
import Badge from '../components/ui/Badge'
import Modal from '../components/ui/Modal'
import Button from '../components/ui/Button'

const APPT_TYPES = [
  { en: 'Assessment',  bn: 'মূল্যায়ন', variant: 'primary' },
  { en: 'Follow-up',   bn: 'ফলো-আপ',   variant: 'info' },
  { en: 'Discharge',   bn: 'ছুটি',       variant: 'warning' },
]

const DEMO_APPTS = [
  { id: '1', time: '09:00', patient: 'Kamal Hossain',  type: 'Assessment' },
  { id: '2', time: '10:30', patient: 'Rina Akter',     type: 'Follow-up' },
  { id: '3', time: '14:00', patient: 'Sabbir Ahmed',   type: 'Follow-up' },
  { id: '4', time: '16:00', patient: 'Arifur Rahman',  type: 'Discharge' },
]

const AppointmentsPage = () => {
  const { lang } = useTheme()
  const isDesktop = useIsDesktop()
  const isWide = useIsWide()
  const [selectedDay, setSelectedDay] = useState(0)
  const [showModal, setShowModal] = useState(false)
  const [appts] = useState(DEMO_APPTS)

  const today = new Date()
  const days = Array.from({ length: isDesktop ? 14 : 7 }, (_, i) => {
    const d = new Date(today)
    d.setDate(today.getDate() + i)
    return d
  })

  const dayLabels = {
    en: ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'],
    bn: ['র','সো','ম','ব','বৃ','শু','শ'],
  }

  const headerRight = isDesktop ? (
    <button
      onClick={() => setShowModal(true)}
      style={{
        height: 38, padding: '0 14px', borderRadius: 11,
        background: 'var(--color-primary)', color: '#fff', border: 'none',
        fontSize: 13, fontWeight: 600, cursor: 'pointer',
        display: 'flex', alignItems: 'center', gap: 6, outline: 'none',
        boxShadow: '0 4px 12px color-mix(in oklab, var(--color-primary) 28%, transparent)',
      }}
    >
      <Plus size={15} />{lang === 'bn' ? 'অ্যাপয়েন্টমেন্ট' : 'New appointment'}
    </button>
  ) : null

  const weekStrip = (
    <div style={{
      display: isDesktop ? 'grid' : 'flex',
      gridTemplateColumns: isDesktop ? `repeat(${days.length}, 1fr)` : undefined,
      gap: isDesktop ? 8 : 6,
      marginBottom: 24,
      overflowX: isDesktop ? 'visible' : 'auto',
      scrollbarWidth: 'none',
    }}>
      {days.map((d, i) => {
        const label = dayLabels[lang][d.getDay()]
        const dateNum = lang === 'bn' ? toBn(d.getDate()) : d.getDate()
        const isToday = i === 0
        const active = selectedDay === i
        return (
          <button key={i} onClick={() => setSelectedDay(i)} style={{
            flex: isDesktop ? undefined : '0 0 auto',
            minWidth: 44, padding: isDesktop ? '12px 4px' : '8px 4px',
            borderRadius: 12, textAlign: 'center', cursor: 'pointer', outline: 'none',
            background: active ? 'var(--color-primary)' : 'var(--color-surface)',
            border: `1px solid ${active ? 'var(--color-primary)' : 'var(--color-border)'}`,
            color: active ? '#fff' : 'var(--color-text)',
            position: 'relative',
          }}>
            <div style={{ fontSize: 10, fontWeight: 600, opacity: 0.8, textTransform: 'uppercase', letterSpacing: '.04em' }}>{label}</div>
            <div style={{ fontSize: isDesktop ? 18 : 14, fontWeight: 700, marginTop: 4, fontVariantNumeric: 'tabular-nums' }}>{dateNum}</div>
            {isToday && !active && (
              <div style={{ position: 'absolute', bottom: 4, left: '50%', transform: 'translateX(-50%)', width: 4, height: 4, borderRadius: '50%', background: 'var(--color-primary)' }} />
            )}
          </button>
        )
      })}
    </div>
  )

  const apptList = (
    <>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
        <span style={{ fontSize: isDesktop ? 17 : 15, fontWeight: 600, color: 'var(--color-text)', letterSpacing: '-0.015em' }}>
          {selectedDay === 0 ? (lang === 'bn' ? 'আজ' : 'Today') : days[selectedDay].toLocaleDateString(lang === 'bn' ? 'bn-BD' : 'en-US', { weekday: 'long', month: 'short', day: 'numeric' })}
        </span>
        <Badge variant="primary">{numFmt(lang, selectedDay === 0 ? appts.length : 0)} {lang === 'bn' ? 'টি' : 'appts'}</Badge>
      </div>

      {selectedDay === 0 ? (
        <div style={{
          display: 'grid',
          gridTemplateColumns: isDesktop && !isWide ? '1fr 1fr' : '1fr',
          gap: 8,
        }}>
          {appts.map(a => {
            const type = APPT_TYPES.find(t => t.en === a.type) || APPT_TYPES[0]
            return (
              <Card key={a.id} padding="sm">
                <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                  <div style={{ minWidth: 56, padding: '8px 0', textAlign: 'center', borderRadius: 8, background: 'var(--color-surface-muted)', fontSize: 13, fontWeight: 700, color: 'var(--color-text)', fontVariantNumeric: 'tabular-nums' }}>
                    {a.time}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--color-text)' }}>{a.patient}</div>
                    <div style={{ fontSize: 11, color: 'var(--color-text-muted)', marginTop: 2 }}>{type[lang === 'bn' ? 'bn' : 'en']}</div>
                  </div>
                  <Badge variant={type.variant} dot>{type[lang === 'bn' ? 'bn' : 'en']}</Badge>
                </div>
              </Card>
            )
          })}
        </div>
      ) : (
        <div style={{ textAlign: 'center', padding: '40px 0', color: 'var(--color-text-muted)', fontSize: 14 }}>
          {lang === 'bn' ? 'কোনো অ্যাপয়েন্টমেন্ট নেই' : 'No appointments'}
        </div>
      )}
    </>
  )

  const summaryCard = (
    <Card padding="md">
      <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: '.04em', marginBottom: 12 }}>
        {lang === 'bn' ? 'এই সপ্তাহ' : 'This week'}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
        <div>
          <div style={{ fontSize: 28, fontWeight: 600, color: 'var(--color-text)', fontVariantNumeric: 'tabular-nums', letterSpacing: '-0.02em' }}>{numFmt(lang, appts.length)}</div>
          <div style={{ fontSize: 11, color: 'var(--color-text-muted)' }}>{lang === 'bn' ? 'অ্যাপয়েন্টমেন্ট' : 'Appointments'}</div>
        </div>
        <div>
          <div style={{ fontSize: 28, fontWeight: 600, color: 'var(--color-success)', fontVariantNumeric: 'tabular-nums', letterSpacing: '-0.02em' }}>{numFmt(lang, 92)}%</div>
          <div style={{ fontSize: 11, color: 'var(--color-text-muted)' }}>{lang === 'bn' ? 'উপস্থিতি' : 'Show-up rate'}</div>
        </div>
      </div>
    </Card>
  )

  return (
    <AppShell
      title={lang === 'bn' ? 'সূচি' : 'Schedule'}
      subtitle={isDesktop ? (lang === 'bn' ? 'আপনার অ্যাপয়েন্টমেন্ট' : 'Your appointment calendar') : undefined}
      headerRight={headerRight}
      mobileHeader={!isDesktop}
    >
      {weekStrip}

      <div style={{
        display: 'grid',
        gridTemplateColumns: isWide ? '1.6fr 1fr' : '1fr',
        gap: 20,
      }}>
        <div>{apptList}</div>
        {isWide && <div>{summaryCard}</div>}
      </div>

      {!isDesktop && (
        <button
          onClick={() => setShowModal(true)}
          style={{
            position: 'fixed', bottom: 88, right: 18,
            width: 56, height: 56, borderRadius: 18,
            background: 'var(--color-primary)', color: '#fff', border: 'none', cursor: 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: '0 8px 24px color-mix(in oklab, var(--color-primary) 40%, transparent)',
            zIndex: 40,
          }}
        >
          <Plus size={24} />
        </button>
      )}

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title={lang === 'bn' ? 'অ্যাপয়েন্টমেন্ট যোগ' : 'Add Appointment'} size="md">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ fontSize: 13, color: 'var(--color-text-muted)' }}>
            {lang === 'bn' ? 'এই ফিচার শীঘ্রই আসছে — ডেমো মোডে অ্যাপয়েন্টমেন্ট সংরক্ষণ হবে।' : 'Full scheduling coming soon. Appointments will be saved in demo mode.'}
          </div>
          <Button full onClick={() => setShowModal(false)}>{lang === 'bn' ? 'ঠিক আছে' : 'OK'}</Button>
        </div>
      </Modal>
    </AppShell>
  )
}

export default AppointmentsPage
