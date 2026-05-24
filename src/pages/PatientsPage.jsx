import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, Plus, Users, Phone, ArrowRight } from 'lucide-react'
import { usePatients } from '../hooks/usePatients'
import { useTheme } from '../hooks/useTheme'
import { useIsDesktop } from '../hooks/useMediaQuery'
import AppShell from '../components/layout/AppShell'
import Modal from '../components/ui/Modal'
import Button from '../components/ui/Button'
import Input from '../components/ui/Input'
import Card from '../components/ui/Card'
import Avatar from '../components/ui/Avatar'
import Progress from '../components/ui/Progress'
import Chip from '../components/ui/Chip'

const PatientsPage = () => {
  const navigate = useNavigate()
  const { patients, loading, addPatient } = usePatients()
  const { lang } = useTheme()
  const isDesktop = useIsDesktop()
  const [filter, setFilter] = useState('all')
  const [search, setSearch] = useState('')
  const [showAddModal, setShowAddModal] = useState(false)
  const [formData, setFormData] = useState({ name: '', phone: '', condition: '' })
  const [isSubmitting, setIsSubmitting] = useState(false)

  const filtered = patients.filter(p => {
    const q = search.toLowerCase()
    if (q && !(p.name + p.phone + (p.condition || '')).toLowerCase().includes(q)) return false
    if (filter === 'recent' && patients.indexOf(p) > 2) return false
    return true
  })

  const chips = [
    { id: 'all',    label: { en: 'All',    bn: 'সব' },         count: patients.length },
    { id: 'recent', label: { en: 'Recent', bn: 'সাম্প্রতিক' }, count: Math.min(3, patients.length) },
  ]

  const handleAdd = async e => {
    e.preventDefault()
    setIsSubmitting(true)
    const { error } = await addPatient(formData)
    if (!error) { setShowAddModal(false); setFormData({ name: '', phone: '', condition: '' }) }
    setIsSubmitting(false)
  }

  const headerRight = isDesktop ? (
    <button
      onClick={() => setShowAddModal(true)}
      style={{
        height: 38, padding: '0 14px', borderRadius: 11,
        background: 'var(--color-primary)', color: '#fff', border: 'none',
        fontSize: 13, fontWeight: 600, cursor: 'pointer',
        display: 'flex', alignItems: 'center', gap: 6, outline: 'none',
        boxShadow: '0 4px 12px color-mix(in oklab, var(--color-primary) 28%, transparent)',
      }}
    >
      <Plus size={15} />{lang === 'bn' ? 'নতুন রোগী' : 'Add patient'}
    </button>
  ) : null

  const list = (
    <>
      {loading ? (
        <div style={{
          display: 'grid',
          gridTemplateColumns: isDesktop ? 'repeat(auto-fill, minmax(280px, 1fr))' : '1fr',
          gap: 10,
        }}>
          {[1, 2, 3, 4, 5, 6].map(i => (
            <div key={i} style={{ height: 88, borderRadius: 16, background: 'var(--color-surface-muted)' }} />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '48px 24px' }}>
          <div style={{ width: 64, height: 64, borderRadius: '50%', background: 'var(--color-surface-muted)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
            <Users size={28} style={{ color: 'var(--color-text-faint)' }} />
          </div>
          <p style={{ color: 'var(--color-text-muted)', fontSize: 14 }}>
            {search
              ? (lang === 'bn' ? 'কোনো রোগী পাওয়া যায়নি' : 'No patients found')
              : (lang === 'bn' ? 'এখনো কোনো রোগী নেই' : 'No patients yet')}
          </p>
        </div>
      ) : (
        <div style={{
          display: 'grid',
          gridTemplateColumns: isDesktop ? 'repeat(auto-fill, minmax(300px, 1fr))' : '1fr',
          gap: isDesktop ? 12 : 8,
        }}>
          {filtered.map(p => (
            <Card key={p.id} padding="sm" onClick={() => navigate(`/patients/${p.id}`)}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <Avatar name={p.name} size={isDesktop ? 48 : 44} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 15, fontWeight: 600, color: 'var(--color-text)', letterSpacing: '-0.01em', marginBottom: 3, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {p.name}
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--color-text-muted)', marginBottom: p.condition ? 6 : 0, display: 'flex', alignItems: 'center', gap: 4 }}>
                    {p.condition ? <span>{p.condition} · </span> : null}
                    <Phone size={11} /><span>{p.phone}</span>
                  </div>
                  {p.condition && <Progress value={65} height={4} />}
                </div>
                <ArrowRight size={16} style={{ color: 'var(--color-text-faint)' }} />
              </div>
            </Card>
          ))}
        </div>
      )}
    </>
  )

  return (
    <AppShell
      title={lang === 'bn' ? 'রোগী' : 'Patients'}
      subtitle={isDesktop ? (lang === 'bn' ? 'সব রোগী এক জায়গায়' : 'All patients in one place') : undefined}
      headerRight={headerRight}
      mobileHeader={!isDesktop}
    >
      {/* Search + chips */}
      {isDesktop ? (
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 18 }}>
          <div style={{ flex: 1, maxWidth: 420 }}>
            <Input icon={Search} placeholder={lang === 'bn' ? 'রোগী খুঁজুন…' : 'Search patients…'} value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            {chips.map(c => (
              <Chip key={c.id} active={filter === c.id} onClick={() => setFilter(c.id)} count={c.count}>{c.label[lang]}</Chip>
            ))}
          </div>
        </div>
      ) : (
        <div style={{ marginBottom: 12 }}>
          <Input icon={Search} placeholder={lang === 'bn' ? 'রোগী খুঁজুন…' : 'Search patients…'} value={search} onChange={e => setSearch(e.target.value)} />
          <div style={{ display: 'flex', gap: 8, marginTop: 10, overflowX: 'auto', scrollbarWidth: 'none' }}>
            {chips.map(c => (
              <Chip key={c.id} active={filter === c.id} onClick={() => setFilter(c.id)} count={c.count}>{c.label[lang]}</Chip>
            ))}
          </div>
        </div>
      )}

      <div style={{ position: 'relative' }}>
        {list}

        {/* Mobile FAB only */}
        {!isDesktop && (
          <button
            onClick={() => setShowAddModal(true)}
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
      </div>

      <Modal isOpen={showAddModal} onClose={() => setShowAddModal(false)} title={lang === 'bn' ? 'রোগী যোগ করুন' : 'Add Patient'} size="md">
        <form onSubmit={handleAdd} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <Input label={lang === 'bn' ? 'পুরো নাম *' : 'Full Name *'} placeholder={lang === 'bn' ? 'নাম লিখুন' : 'Enter name'} value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} required />
          <Input label={lang === 'bn' ? 'ফোন নম্বর *' : 'Phone *'} placeholder="01XXXXXXXXX" value={formData.phone} onChange={e => setFormData({ ...formData, phone: e.target.value })} required />
          <Input label={lang === 'bn' ? 'রোগের বিবরণ' : 'Condition'} placeholder={lang === 'bn' ? 'যেমন: কোমর ব্যথা' : 'e.g. Lower back pain'} value={formData.condition} onChange={e => setFormData({ ...formData, condition: e.target.value })} />
          <div style={{ display: 'flex', gap: 10, paddingTop: 4 }}>
            <Button variant="outline" onClick={() => setShowAddModal(false)} type="button" style={{ flex: 1 }}>{lang === 'bn' ? 'বাতিল' : 'Cancel'}</Button>
            <Button type="submit" isLoading={isSubmitting} style={{ flex: 1 }}>{lang === 'bn' ? 'যোগ করুন' : 'Add Patient'}</Button>
          </div>
        </form>
      </Modal>
    </AppShell>
  )
}

export default PatientsPage
