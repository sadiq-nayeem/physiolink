import { useNavigate } from 'react-router-dom'
import { LogOut } from 'lucide-react'
import { useAuth } from '../hooks/useAuth'
import { usePatients } from '../hooks/usePatients'
import { useExerciseLibrary } from '../hooks/useExerciseLibrary'
import { useTheme, numFmt } from '../hooks/useTheme'
import { useIsDesktop, useIsWide } from '../hooks/useMediaQuery'
import AppShell from '../components/layout/AppShell'
import Card from '../components/ui/Card'
import Button from '../components/ui/Button'
import Avatar from '../components/ui/Avatar'
import Badge from '../components/ui/Badge'

const PREFS = [
  { en: 'Notifications',       bn: 'বিজ্ঞপ্তি',              on: true },
  { en: 'Weekly report',       bn: 'সাপ্তাহিক প্রতিবেদন', on: true },
  { en: 'Follow-up reminders', bn: 'ফলোআপ স্মরণ',           on: false },
]

const ProfilePage = () => {
  const navigate = useNavigate()
  const { profile, signOut } = useAuth()
  const { patients } = usePatients()
  const { exercises } = useExerciseLibrary()
  const { lang } = useTheme()
  const isDesktop = useIsDesktop()
  const isWide = useIsWide()

  const handleSignOut = async () => {
    await signOut()
    navigate('/auth')
  }

  const name = profile?.full_name || profile?.email || 'User'
  const email = profile?.email || ''

  const stats = [
    { v: patients.length,  en: 'Patients',  bn: 'রোগী' },
    { v: 0,                en: 'Plans',     bn: 'প্ল্যান' },
    { v: exercises.length, en: 'Exercises', bn: 'ব্যায়াম' },
    { v: 0,                en: 'Sessions',  bn: 'সেশন' },
  ]

  const profileCard = (
    <Card padding="lg" style={{ textAlign: isDesktop ? 'left' : 'center' }}>
      <div style={{
        display: 'flex',
        flexDirection: isDesktop ? 'row' : 'column',
        alignItems: 'center', gap: isDesktop ? 18 : 0,
      }}>
        <div style={{ marginBottom: isDesktop ? 0 : 10 }}>
          <Avatar name={name} size={isDesktop ? 84 : 72} />
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: isDesktop ? 22 : 18, fontWeight: 600, color: 'var(--color-text)', letterSpacing: '-0.02em' }}>{name}</div>
          <div style={{ fontSize: 13, color: 'var(--color-text-muted)', marginTop: 4 }}>{email}</div>
          <div style={{ marginTop: 12, display: 'flex', justifyContent: isDesktop ? 'flex-start' : 'center' }}>
            <Badge variant="primary" dot>{lang === 'bn' ? 'প্রো একাউন্ট' : 'Pro account'}</Badge>
          </div>
        </div>
      </div>
    </Card>
  )

  const statsBlock = (
    <div style={{
      display: 'grid',
      gridTemplateColumns: isDesktop ? 'repeat(4, 1fr)' : '1fr 1fr 1fr',
      gap: isDesktop ? 12 : 8,
    }}>
      {(isDesktop ? stats : stats.slice(0, 3)).map((s, i) => (
        <Card key={i} padding="sm" style={{ textAlign: 'center' }}>
          <div style={{ fontSize: isDesktop ? 26 : 22, fontWeight: 600, color: 'var(--color-text)', fontVariantNumeric: 'tabular-nums', letterSpacing: '-0.02em', lineHeight: 1 }}>
            {numFmt(lang, s.v)}
          </div>
          <div style={{ fontSize: 11, color: 'var(--color-text-muted)', marginTop: 6 }}>{s[lang === 'bn' ? 'bn' : 'en']}</div>
        </Card>
      ))}
    </div>
  )

  const prefsCard = (
    <div>
      <div style={{ fontSize: 15, fontWeight: 600, color: 'var(--color-text)', marginBottom: 10, letterSpacing: '-0.015em' }}>
        {lang === 'bn' ? 'পছন্দসমূহ' : 'Preferences'}
      </div>
      <Card padding="none">
        {PREFS.map((r, i) => (
          <div key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 18px', borderBottom: i < PREFS.length - 1 ? '1px solid var(--color-border)' : 'none' }}>
            <span style={{ fontSize: 14, color: 'var(--color-text)' }}>{lang === 'bn' ? r.bn : r.en}</span>
            <div style={{ width: 36, height: 22, borderRadius: 999, background: r.on ? 'var(--color-primary)' : 'var(--color-border-strong)', position: 'relative', cursor: 'pointer' }}>
              <div style={{ position: 'absolute', top: 2, left: r.on ? 16 : 2, width: 18, height: 18, borderRadius: '50%', background: '#fff', boxShadow: '0 1px 3px rgba(0,0,0,.2)', transition: 'left 0.2s' }} />
            </div>
          </div>
        ))}
      </Card>
    </div>
  )

  const aboutCard = (
    <Card padding="md">
      <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--color-text)', marginBottom: 4 }}>PhysioLink BD</div>
      <div style={{ fontSize: 12, color: 'var(--color-text-muted)' }}>
        {lang === 'bn'
          ? 'বাংলাদেশি ফিজিওথেরাপিস্টদের জন্য রোগী ব্যবস্থাপনা অ্যাপ'
          : 'Patient management app for Bangladeshi physiotherapists'}
      </div>
    </Card>
  )

  const signOutBtn = (
    <Button variant="danger" full icon={LogOut} onClick={handleSignOut}>
      {lang === 'bn' ? 'লগ আউট' : 'Sign Out'}
    </Button>
  )

  return (
    <AppShell
      title={lang === 'bn' ? 'প্রোফাইল' : 'Profile'}
      subtitle={isDesktop ? (lang === 'bn' ? 'অ্যাকাউন্ট এবং পছন্দ' : 'Account and preferences') : undefined}
      mobileHeader={!isDesktop}
    >
      <div style={{
        display: 'grid',
        gridTemplateColumns: isWide ? '1fr 1.3fr' : '1fr',
        gap: isDesktop ? 20 : 14,
      }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: isDesktop ? 16 : 14 }}>
          {profileCard}
          {statsBlock}
          {!isWide && prefsCard}
          {aboutCard}
          {signOutBtn}
        </div>
        {isWide && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {prefsCard}
          </div>
        )}
      </div>
    </AppShell>
  )
}

export default ProfilePage
