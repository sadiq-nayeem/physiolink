import { useState } from 'react'
import { Search, Plus, Edit, Trash2, Play, Lock } from 'lucide-react'
import { useAuth } from '../hooks/useAuth'
import { useExerciseLibrary, CATEGORIES } from '../hooks/useExerciseLibrary'
import { useTheme } from '../hooks/useTheme'
import { useIsDesktop, useIsWide } from '../hooks/useMediaQuery'
import AppShell from '../components/layout/AppShell'
import Modal from '../components/ui/Modal'
import Button from '../components/ui/Button'
import Input from '../components/ui/Input'
import Textarea from '../components/ui/Textarea'
import Card from '../components/ui/Card'

const DEFAULT_FORM = {
  title_en: '',
  title_bn: '',
  category: 'lower_back',
  purpose: '',
  purpose_bn: '',
  starting_position: '',
  starting_position_bn: '',
  stepsText: '',
  stepsBnText: '',
  precautions: '',
  precautions_bn: '',
  video_url: '',
  default_sets: 2,
  default_reps: 10,
  default_hold_sec: '',
  difficulty: 'beginner',
}

const splitLines = value => value.split('\n').map(line => line.trim()).filter(Boolean)
const joinLines = value => Array.isArray(value) ? value.join('\n') : ''

const ExercisesPage = () => {
  const { user } = useAuth()
  const { exercises, loading, addExercise, updateExercise, deleteExercise, getYoutubeId } = useExerciseLibrary()
  const { lang } = useTheme()
  const isDesktop = useIsDesktop()
  const isWide = useIsWide()
  const [search, setSearch] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [editTarget, setEditTarget] = useState(null)
  const [formData, setFormData] = useState(DEFAULT_FORM)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const filtered = exercises.filter(e => {
    const q = search.toLowerCase()
    return (
      (e.title_en || '').toLowerCase().includes(q) ||
      (e.title_bn || '').includes(search) ||
      (e.purpose || '').toLowerCase().includes(q)
    )
  })

  const canEdit = e => e.source !== 'global' && (!e.created_by || e.created_by === user?.id || e.created_by === 'demo-user-id')

  const openAdd = () => {
    setEditTarget(null)
    setFormData(DEFAULT_FORM)
    setShowModal(true)
  }

  const openEdit = (exercise, ev) => {
    ev.stopPropagation()
    if (!canEdit(exercise)) return
    setEditTarget(exercise)
    setFormData({
      title_en: exercise.title_en || '',
      title_bn: exercise.title_bn || '',
      category: exercise.category || 'lower_back',
      purpose: exercise.purpose || '',
      purpose_bn: exercise.purpose_bn || '',
      starting_position: exercise.starting_position || '',
      starting_position_bn: exercise.starting_position_bn || '',
      stepsText: joinLines(exercise.steps),
      stepsBnText: joinLines(exercise.steps_bn),
      precautions: exercise.precautions || '',
      precautions_bn: exercise.precautions_bn || '',
      video_url: exercise.video_url || '',
      default_sets: exercise.default_sets || 2,
      default_reps: exercise.default_reps || 10,
      default_hold_sec: exercise.default_hold_sec || '',
      difficulty: exercise.difficulty || 'beginner',
    })
    setShowModal(true)
  }

  const handleSubmit = async ev => {
    ev.preventDefault()
    setIsSubmitting(true)
    const data = {
      title_en: formData.title_en.trim(),
      title_bn: formData.title_bn.trim() || null,
      category: formData.category,
      purpose: formData.purpose.trim() || null,
      purpose_bn: formData.purpose_bn.trim() || null,
      starting_position: formData.starting_position.trim() || null,
      starting_position_bn: formData.starting_position_bn.trim() || null,
      steps: splitLines(formData.stepsText),
      steps_bn: splitLines(formData.stepsBnText),
      precautions: formData.precautions.trim() || null,
      precautions_bn: formData.precautions_bn.trim() || null,
      video_url: formData.video_url.trim() || null,
      default_sets: +formData.default_sets || 2,
      default_reps: +formData.default_reps || 10,
      default_hold_sec: formData.default_hold_sec ? +formData.default_hold_sec : null,
      difficulty: formData.difficulty,
      equipment: 'none',
    }

    if (editTarget) await updateExercise(editTarget.id, data)
    else await addExercise(data)

    setShowModal(false)
    setIsSubmitting(false)
  }

  const handleDelete = async (exercise, ev) => {
    ev.stopPropagation()
    if (!canEdit(exercise)) return
    if (window.confirm(lang === 'bn' ? 'মুছে ফেলবেন?' : 'Delete this exercise?')) {
      await deleteExercise(exercise.id)
    }
  }

  const previewId = getYoutubeId(formData.video_url)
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
      subtitle={isDesktop ? (lang === 'bn' ? 'গ্লোবাল ও নিজের ব্যায়াম লাইব্রেরি' : 'Global and custom exercise library') : undefined}
      headerRight={headerRight}
      mobileHeader={!isDesktop}
    >
      <div style={{ marginBottom: 16, maxWidth: isDesktop ? 420 : '100%' }}>
        <Input icon={Search} placeholder={lang === 'bn' ? 'ব্যায়াম খুঁজুন...' : 'Search exercises...'} value={search} onChange={e => setSearch(e.target.value)} />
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
            const thumb = getYoutubeId(e.video_url)
            const editable = canEdit(e)
            const title = lang === 'bn' ? (e.title_bn || e.title_en) : e.title_en
            const category = CATEGORIES.find(c => c.key === e.category)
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
                <div style={{ fontSize: isDesktop ? 14 : 13, fontWeight: 600, color: 'var(--color-text)', letterSpacing: '-0.01em', lineHeight: 1.3, marginBottom: 4 }}>{title}</div>
                <div style={{ fontSize: 11, color: 'var(--color-text-muted)', marginBottom: 8 }}>
                  {category ? (lang === 'bn' ? category.bn : category.en) : e.category} · {lang === 'bn' ? `${e.default_sets}×${e.default_reps}` : `${e.default_sets} sets × ${e.default_reps} reps`}
                </div>
                {e.purpose && (
                  <div style={{ fontSize: 12, lineHeight: 1.45, color: 'var(--color-text-muted)', marginBottom: 10 }}>
                    {e.purpose}
                  </div>
                )}
                <div style={{ display: 'flex', gap: 6 }}>
                  <button
                    onClick={ev => openEdit(e, ev)}
                    disabled={!editable}
                    style={{
                      flex: 1, height: 30, borderRadius: 8,
                      border: '1px solid var(--color-border)',
                      background: 'transparent',
                      color: editable ? 'var(--color-text-muted)' : 'var(--color-text-subtle)',
                      cursor: editable ? 'pointer' : 'default',
                      fontSize: 11, fontWeight: 600,
                      display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4,
                    }}
                  >
                    {editable ? <Edit size={12} /> : <Lock size={12} />}
                    {editable ? (lang === 'bn' ? 'সম্পাদনা' : 'Edit') : (lang === 'bn' ? 'গ্লোবাল' : 'Global')}
                  </button>
                  {editable && (
                    <button onClick={ev => handleDelete(e, ev)} style={{ width: 30, height: 30, borderRadius: 8, border: '1px solid var(--color-border)', background: 'transparent', color: 'var(--color-danger)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <Trash2 size={12} />
                    </button>
                  )}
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

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} size="md" title={editTarget ? (lang === 'bn' ? 'ব্যায়াম সম্পাদনা' : 'Edit exercise') : (lang === 'bn' ? 'ব্যায়াম যোগ করুন' : 'Add exercise')}>
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <Input label={lang === 'bn' ? 'নাম *' : 'Name *'} placeholder="Pelvic Tilt" value={formData.title_en} onChange={e => setFormData({ ...formData, title_en: e.target.value })} required />
          <Input label={lang === 'bn' ? 'বাংলা নাম' : 'Bengali name'} value={formData.title_bn} onChange={e => setFormData({ ...formData, title_bn: e.target.value })} />
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <label style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 13, fontWeight: 600, color: 'var(--color-text)' }}>
              {lang === 'bn' ? 'ক্যাটাগরি' : 'Category'}
              <select value={formData.category} onChange={e => setFormData({ ...formData, category: e.target.value })} style={{ height: 48, border: 'none', borderRadius: 12, background: 'var(--color-surface-muted)', color: 'var(--color-text)', padding: '0 12px', font: 'inherit' }}>
                {CATEGORIES.map(c => <option key={c.key} value={c.key}>{lang === 'bn' ? c.bn : c.en}</option>)}
              </select>
            </label>
            <label style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 13, fontWeight: 600, color: 'var(--color-text)' }}>
              {lang === 'bn' ? 'কঠিনতা' : 'Difficulty'}
              <select value={formData.difficulty} onChange={e => setFormData({ ...formData, difficulty: e.target.value })} style={{ height: 48, border: 'none', borderRadius: 12, background: 'var(--color-surface-muted)', color: 'var(--color-text)', padding: '0 12px', font: 'inherit' }}>
                <option value="beginner">Beginner</option>
                <option value="intermediate">Intermediate</option>
                <option value="advanced">Advanced</option>
              </select>
            </label>
          </div>
          <Input label="YouTube URL" placeholder="https://youtube.com/watch?v=..." value={formData.video_url} onChange={e => setFormData({ ...formData, video_url: e.target.value })} />
          {previewId && (
            <img src={`https://img.youtube.com/vi/${previewId}/mqdefault.jpg`} alt="preview" style={{ width: '100%', borderRadius: 10, aspectRatio: '16/9', objectFit: 'cover' }} />
          )}
          <Textarea label={lang === 'bn' ? 'উদ্দেশ্য' : 'Purpose'} placeholder="What this exercise helps with" value={formData.purpose} onChange={e => setFormData({ ...formData, purpose: e.target.value })} />
          <Textarea label={lang === 'bn' ? 'শুরুর অবস্থান' : 'Starting position'} placeholder="Lie on your back with knees bent..." value={formData.starting_position} onChange={e => setFormData({ ...formData, starting_position: e.target.value })} />
          <Textarea label={lang === 'bn' ? 'ধাপসমূহ' : 'Steps'} placeholder="One step per line" value={formData.stepsText} onChange={e => setFormData({ ...formData, stepsText: e.target.value })} />
          <Textarea label={lang === 'bn' ? 'সতর্কতা' : 'Precautions'} placeholder="Stop if sharp pain increases..." value={formData.precautions} onChange={e => setFormData({ ...formData, precautions: e.target.value })} />
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10 }}>
            <Input label={lang === 'bn' ? 'সেট' : 'Sets'} type="number" min="1" value={formData.default_sets} onChange={e => setFormData({ ...formData, default_sets: e.target.value })} />
            <Input label={lang === 'bn' ? 'বার' : 'Reps'} type="number" min="1" value={formData.default_reps} onChange={e => setFormData({ ...formData, default_reps: e.target.value })} />
            <Input label={lang === 'bn' ? 'হোল্ড' : 'Hold sec'} type="number" min="0" value={formData.default_hold_sec} onChange={e => setFormData({ ...formData, default_hold_sec: e.target.value })} />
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
