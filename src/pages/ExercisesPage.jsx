import { useState } from 'react'
import { Search, Plus, Edit, Trash2, Play } from 'lucide-react'
import { useExercises } from '../hooks/useExercises'
import { useTheme } from '../hooks/useTheme'
import { useIsDesktop, useIsWide } from '../hooks/useMediaQuery'
import AppShell from '../components/layout/AppShell'
import Modal from '../components/ui/Modal'
import Button from '../components/ui/Button'
import Input from '../components/ui/Input'
import Textarea from '../components/ui/Textarea'
import Card from '../components/ui/Card'

const ExercisesPage = () => {
  const { exercises, loading, addExercise, updateExercise, deleteExercise, getYoutubeId } = useExercises()
  const { lang } = useTheme()
  const isDesktop = useIsDesktop()
  const isWide = useIsWide()
  const [search, setSearch] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [editTarget, setEditTarget] = useState(null)
  const [formData, setFormData] = useState({ title: '', youtube_url: '', description: '', default_sets: 3, default_reps: 10 })
  const [isSubmitting, setIsSubmitting] = useState(false)

  const filtered = exercises.filter(e => e.title.toLowerCase().includes(search.toLowerCase()))

  const openAdd = () => { setEditTarget(null); setFormData({ title: '', youtube_url: '', description: '', default_sets: 3, default_reps: 10 }); setShowModal(true) }
  const openEdit = (e, ev) => { ev.stopPropagation(); setEditTarget(e); setFormData({ title: e.title, youtube_url: e.youtube_url || '', description: e.description || '', default_sets: e.default_sets, default_reps: e.default_reps }); setShowModal(true) }

  const handleSubmit = async ev => {
    ev.preventDefault()
    setIsSubmitting(true)
    const data = { ...formData, default_sets: +formData.default_sets, default_reps: +formData.default_reps }
    if (editTarget) { await updateExercise(editTarget.id, data) }
    else { await addExercise(data) }
    setShowModal(false)
    setIsSubmitting(false)
  }

  const handleDelete = async (id, ev) => {
    ev.stopPropagation()
    if (window.confirm(lang === 'bn' ? 'মুছে ফেলবেন?' : 'Delete this exercise?')) {
      await deleteExercise(id)
    }
  }

  const previewId = getYoutubeId(formData.youtube_url)

  const gridCols = isWide ? 'repeat(4, 1fr)' : isDesktop ? 'repeat(3, 1fr)' : '1fr 1fr'
  const thumbHeight = isDesktop ? 140 : 76

  const headerRight = isDesktop ? (
    <button
      onClick={openAdd}
      style={{
        height: 38, padding: '0 14px', borderRadius: 11,
        background: 'var(--color-primary)', color: '#fff', border: 'none',
        fontSize: 13, fontWeight: 600, cursor: 'pointer',
        display: 'flex', alignItems: 'center', gap: 6, outline: 'none',
        boxShadow: '0 4px 12px color-mix(in oklab, var(--color-primary) 28%, transparent)',
      }}
    >
      <Plus size={15} />{lang === 'bn' ? 'ব্যায়াম যোগ' : 'Add exercise'}
    </button>
  ) : null

  return (
    <AppShell
      title={lang === 'bn' ? 'ব্যায়াম' : 'Exercises'}
      subtitle={isDesktop ? (lang === 'bn' ? 'ব্যায়াম লাইব্রেরি' : 'Exercise library') : undefined}
      headerRight={headerRight}
      mobileHeader={!isDesktop}
    >
      {/* Search */}
      <div style={{ marginBottom: 16, maxWidth: isDesktop ? 420 : '100%' }}>
        <Input icon={Search} placeholder={lang === 'bn' ? 'ব্যায়াম খুঁজুন…' : 'Search exercises…'} value={search} onChange={e => setSearch(e.target.value)} />
      </div>

      {loading ? (
        <div style={{ display: 'grid', gridTemplateColumns: gridCols, gap: 12 }}>
          {[1,2,3,4,5,6,7,8].map(i => <div key={i} style={{ height: 220, borderRadius: 16, background: 'var(--color-surface-muted)' }} />)}
        </div>
      ) : filtered.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '48px 24px', color: 'var(--color-text-muted)', fontSize: 14 }}>
          {search ? (lang === 'bn' ? 'কোনো ব্যায়াম পাওয়া যায়নি' : 'No exercises found') : (lang === 'bn' ? 'এখনো কোনো ব্যায়াম নেই' : 'No exercises yet')}
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: gridCols, gap: isDesktop ? 14 : 10 }}>
          {filtered.map(e => {
            const thumb = getYoutubeId(e.youtube_url)
            return (
              <Card key={e.id} padding="sm">
                <div style={{
                  height: thumbHeight, borderRadius: 12, marginBottom: 12, overflow: 'hidden',
                  background: thumb ? `url(https://img.youtube.com/vi/${thumb}/mqdefault.jpg) center/cover` : 'var(--color-surface-muted)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative',
                }}>
                  <div style={{
                    width: isDesktop ? 48 : 36, height: isDesktop ? 48 : 36, borderRadius: '50%',
                    background: 'rgba(0,0,0,.55)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                  }}>
                    <Play size={isDesktop ? 18 : 14} color="#fff" fill="#fff" />
                  </div>
                </div>
                <div style={{ fontSize: isDesktop ? 14 : 13, fontWeight: 600, color: 'var(--color-text)', letterSpacing: '-0.01em', lineHeight: 1.3, marginBottom: 4 }}>{e.title}</div>
                <div style={{ fontSize: 11, color: 'var(--color-text-muted)', marginBottom: 10 }}>
                  {lang === 'bn' ? `${e.default_sets}×${e.default_reps}` : `${e.default_sets} sets × ${e.default_reps} reps`}
                </div>
                <div style={{ display: 'flex', gap: 6 }}>
                  <button onClick={ev => openEdit(e, ev)} style={{ flex: 1, height: 30, borderRadius: 8, border: '1px solid var(--color-border)', background: 'transparent', color: 'var(--color-text-muted)', cursor: 'pointer', fontSize: 11, fontWeight: 600, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4 }}>
                    <Edit size={12} />{lang === 'bn' ? 'সম্পাদনা' : 'Edit'}
                  </button>
                  <button onClick={ev => handleDelete(e.id, ev)} style={{ width: 30, height: 30, borderRadius: 8, border: '1px solid var(--color-border)', background: 'transparent', color: 'var(--color-danger)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Trash2 size={12} />
                  </button>
                </div>
              </Card>
            )
          })}
        </div>
      )}

      {!isDesktop && (
        <button
          onClick={openAdd}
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

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} size="md" title={editTarget ? (lang === 'bn' ? 'ব্যায়াম সম্পাদনা' : 'Edit Exercise') : (lang === 'bn' ? 'ব্যায়াম যোগ করুন' : 'Add Exercise')}>
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <Input label={lang === 'bn' ? 'শিরোনাম *' : 'Title *'} placeholder={lang === 'bn' ? 'ব্যায়ামের নাম' : 'Exercise name'} value={formData.title} onChange={e => setFormData({ ...formData, title: e.target.value })} required />
          <Input label="YouTube URL" placeholder="https://youtube.com/watch?v=..." value={formData.youtube_url} onChange={e => setFormData({ ...formData, youtube_url: e.target.value })} />
          {previewId && (
            <img src={`https://img.youtube.com/vi/${previewId}/mqdefault.jpg`} alt="preview" style={{ width: '100%', borderRadius: 10, aspectRatio: '16/9', objectFit: 'cover' }} />
          )}
          <Textarea label={lang === 'bn' ? 'বিবরণ' : 'Description'} placeholder={lang === 'bn' ? 'ব্যায়ামের বিবরণ' : 'Exercise description'} value={formData.description} onChange={e => setFormData({ ...formData, description: e.target.value })} />
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <Input label={lang === 'bn' ? 'সেট' : 'Sets'} type="number" min="1" value={formData.default_sets} onChange={e => setFormData({ ...formData, default_sets: e.target.value })} />
            <Input label={lang === 'bn' ? 'বার' : 'Reps'} type="number" min="1" value={formData.default_reps} onChange={e => setFormData({ ...formData, default_reps: e.target.value })} />
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <Button variant="outline" full onClick={() => setShowModal(false)} type="button">{lang === 'bn' ? 'বাতিল' : 'Cancel'}</Button>
            <Button full type="submit" isLoading={isSubmitting}>{editTarget ? (lang === 'bn' ? 'আপডেট' : 'Update') : (lang === 'bn' ? 'যোগ করুন' : 'Add')}</Button>
          </div>
        </form>
      </Modal>
    </AppShell>
  )
}

export default ExercisesPage
