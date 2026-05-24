import { useState, useMemo } from 'react'
import { Search, Plus, Edit, Trash2, Flag, ListChecks } from 'lucide-react'
import { useQuestions } from '../hooks/useQuestions'
import { useTheme } from '../hooks/useTheme'
import { useIsDesktop, useIsWide } from '../hooks/useMediaQuery'
import AppShell from '../components/layout/AppShell'
import Modal from '../components/ui/Modal'
import Button from '../components/ui/Button'
import Input from '../components/ui/Input'
import Card from '../components/ui/Card'
import Badge from '../components/ui/Badge'
import { CATEGORIES, ANSWER_TYPES } from '../data/questionBank'

const SUPPORTS_OPTIONS = ['single_select', 'multi_select']
const TRIGGER_VALUES = {
  yes_no:        [{ value: 'yes', label: 'Yes' }, { value: 'no', label: 'No' }],
  yes_no_unsure: [{ value: 'yes', label: 'Yes' }, { value: 'unsure', label: 'Not sure' }, { value: 'no', label: 'No' }],
}

const emptyForm = () => ({
  text_en: '',
  text_bn: '',
  answer_type: 'yes_no',
  options: [],
  category: 'custom',
  is_red_flag: false,
  red_flag_trigger_value: 'yes',
  is_required: false,
})

const QuestionsPage = () => {
  const { questions, loading, addQuestion, updateQuestion, deleteQuestion, isOwn } = useQuestions()
  const { lang } = useTheme()
  const isDesktop = useIsDesktop()
  const isWide = useIsWide()

  const [search, setSearch] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [editTarget, setEditTarget] = useState(null)
  const [form, setForm] = useState(emptyForm())
  const [saving, setSaving] = useState(false)

  const own = useMemo(() => questions.filter(isOwn), [questions, isOwn])
  const filtered = own.filter(q =>
    q.text_en?.toLowerCase().includes(search.toLowerCase())
    || (q.text_bn || '').toLowerCase().includes(search.toLowerCase())
  )

  const openAdd = () => {
    setEditTarget(null)
    setForm(emptyForm())
    setShowModal(true)
  }

  const openEdit = (q) => {
    setEditTarget(q)
    setForm({
      text_en: q.text_en || '',
      text_bn: q.text_bn || '',
      answer_type: q.answer_type,
      options: Array.isArray(q.options) ? q.options : [],
      category: q.category || 'custom',
      is_red_flag: !!q.is_red_flag,
      red_flag_trigger_value: q.red_flag_trigger?.equals || 'yes',
      is_required: !!q.is_required,
    })
    setShowModal(true)
  }

  const handleDelete = async (q) => {
    if (!window.confirm(lang === 'bn' ? 'প্রশ্ন মুছবেন?' : 'Delete this question?')) return
    await deleteQuestion(q.id)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    const supportsOpts = SUPPORTS_OPTIONS.includes(form.answer_type)
    const payload = {
      text_en: form.text_en.trim(),
      text_bn: form.text_bn.trim() || null,
      answer_type: form.answer_type,
      options: supportsOpts
        ? form.options.filter(o => o.value && o.label_en).map(o => ({ value: o.value, label_en: o.label_en, label_bn: o.label_bn || null }))
        : null,
      category: form.category,
      is_red_flag: form.is_red_flag,
      red_flag_trigger: form.is_red_flag ? { equals: form.red_flag_trigger_value } : null,
      is_required: form.is_required,
    }
    if (editTarget) await updateQuestion(editTarget.id, payload)
    else await addQuestion(payload)
    setSaving(false)
    setShowModal(false)
  }

  const setOption = (i, patch) => {
    const next = [...form.options]
    next[i] = { ...next[i], ...patch }
    setForm({ ...form, options: next })
  }
  const addOption = () => setForm({ ...form, options: [...form.options, { value: '', label_en: '', label_bn: '' }] })
  const removeOption = (i) => setForm({ ...form, options: form.options.filter((_, idx) => idx !== i) })

  const categoryLabel = (id) => {
    if (id === 'common') return lang === 'bn' ? 'সাধারণ' : 'Common'
    if (id === 'red_flag') return lang === 'bn' ? 'সতর্কতা' : 'Red flag'
    if (id === 'goals') return lang === 'bn' ? 'লক্ষ্য' : 'Goals'
    if (id === 'custom') return lang === 'bn' ? 'যেকোনো সময়' : 'Always show'
    const c = CATEGORIES.find(c => c.id === id)
    return c ? c[lang] : id
  }

  const supportsOpts = SUPPORTS_OPTIONS.includes(form.answer_type)
  const supportsTrigger = form.is_red_flag && (form.answer_type === 'yes_no' || form.answer_type === 'yes_no_unsure')

  const headerRight = isDesktop ? (
    <Button size="md" icon={Plus} onClick={openAdd}>
      {lang === 'bn' ? 'প্রশ্ন যোগ' : 'Add question'}
    </Button>
  ) : null

  const gridCols = isWide ? 'repeat(3, 1fr)' : isDesktop ? 'repeat(2, 1fr)' : '1fr'

  return (
    <AppShell
      title={lang === 'bn' ? 'প্রশ্ন' : 'Questions'}
      subtitle={isDesktop ? (lang === 'bn' ? 'কাস্টম মূল্যায়ন প্রশ্ন' : 'Your custom assessment questions') : undefined}
      headerRight={headerRight}
      mobileHeader={!isDesktop}
    >
      <div style={{ marginBottom: 16, maxWidth: isDesktop ? 420 : '100%' }}>
        <Input icon={Search} placeholder={lang === 'bn' ? 'প্রশ্ন খুঁজুন…' : 'Search questions…'} value={search} onChange={e => setSearch(e.target.value)} />
      </div>

      {loading ? (
        <div style={{ display: 'grid', gridTemplateColumns: gridCols, gap: 12 }}>
          {[1,2,3,4].map(i => <div key={i} style={{ height: 130, borderRadius: 16, background: 'var(--color-surface-muted)' }} />)}
        </div>
      ) : filtered.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '48px 24px', color: 'var(--color-text-muted)', fontSize: 14 }}>
          {search
            ? (lang === 'bn' ? 'কোনো প্রশ্ন পাওয়া যায়নি' : 'No questions found')
            : (lang === 'bn' ? 'এখনো কোনো কাস্টম প্রশ্ন নেই। সাধারণ প্রশ্নগুলো মূল্যায়নে অন্তর্ভুক্ত আছে।' : 'No custom questions yet. Built-in questions are already included in every assessment.')}
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: gridCols, gap: isDesktop ? 14 : 10 }}>
          {filtered.map(q => (
            <Card key={q.id} padding="md">
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8, marginBottom: 10 }}>
                <ListChecks size={16} style={{ color: 'var(--color-text-muted)', flexShrink: 0, marginTop: 2 }} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--color-text)', lineHeight: 1.4 }}>{q.text_en}</div>
                  {q.text_bn && <div style={{ fontSize: 12, color: 'var(--color-text-muted)', marginTop: 3 }}>{q.text_bn}</div>}
                </div>
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 10 }}>
                <Badge variant="primary">{categoryLabel(q.category)}</Badge>
                <Badge>{q.answer_type}</Badge>
                {q.is_required && <Badge variant="warning">{lang === 'bn' ? 'আবশ্যক' : 'Required'}</Badge>}
                {q.is_red_flag && <Badge variant="danger" dot><Flag size={10} style={{ marginRight: 4 }} />{lang === 'bn' ? 'সতর্কতা' : 'Red flag'}</Badge>}
              </div>
              <div style={{ display: 'flex', gap: 6 }}>
                <button onClick={() => openEdit(q)} style={{ flex: 1, height: 32, borderRadius: 8, border: '1px solid var(--color-border)', background: 'transparent', color: 'var(--color-text-muted)', cursor: 'pointer', fontSize: 12, fontWeight: 600, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4 }}>
                  <Edit size={12} />{lang === 'bn' ? 'সম্পাদনা' : 'Edit'}
                </button>
                <button onClick={() => handleDelete(q)} style={{ width: 32, height: 32, borderRadius: 8, border: '1px solid var(--color-border)', background: 'transparent', color: 'var(--color-danger)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Trash2 size={12} />
                </button>
              </div>
            </Card>
          ))}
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

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} size="lg" title={editTarget ? (lang === 'bn' ? 'প্রশ্ন সম্পাদনা' : 'Edit question') : (lang === 'bn' ? 'নতুন প্রশ্ন' : 'New question')}>
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <Input label={lang === 'bn' ? 'প্রশ্ন (ইংরেজি) *' : 'Question (English) *'} value={form.text_en} onChange={e => setForm({ ...form, text_en: e.target.value })} required />
          <Input label={lang === 'bn' ? 'প্রশ্ন (বাংলা)' : 'Question (Bengali)'} value={form.text_bn} onChange={e => setForm({ ...form, text_bn: e.target.value })} />

          <div>
            <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--color-text)', marginBottom: 6, display: 'block' }}>
              {lang === 'bn' ? 'উত্তরের ধরন' : 'Answer type'}
            </label>
            <select
              value={form.answer_type}
              onChange={e => setForm({ ...form, answer_type: e.target.value, options: SUPPORTS_OPTIONS.includes(e.target.value) ? form.options : [] })}
              style={{ width: '100%', height: 48, padding: '0 14px', background: 'var(--color-surface-muted)', border: '1px solid transparent', borderRadius: 12, fontSize: 15, color: 'var(--color-text)', outline: 'none', appearance: 'none', cursor: 'pointer' }}
            >
              {ANSWER_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>

          <div>
            <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--color-text)', marginBottom: 6, display: 'block' }}>
              {lang === 'bn' ? 'বিভাগ' : 'Category'}
            </label>
            <select
              value={form.category}
              onChange={e => setForm({ ...form, category: e.target.value })}
              style={{ width: '100%', height: 48, padding: '0 14px', background: 'var(--color-surface-muted)', border: '1px solid transparent', borderRadius: 12, fontSize: 15, color: 'var(--color-text)', outline: 'none', appearance: 'none', cursor: 'pointer' }}
            >
              <option value="custom">{lang === 'bn' ? 'যেকোনো সময় দেখান' : 'Always show'}</option>
              {CATEGORIES.map(c => <option key={c.id} value={c.id}>{c[lang]}</option>)}
            </select>
          </div>

          {supportsOpts && (
            <div>
              <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--color-text)', marginBottom: 6, display: 'block' }}>
                {lang === 'bn' ? 'বিকল্প' : 'Options'}
              </label>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {form.options.map((o, i) => (
                  <div key={i} style={{ display: 'flex', gap: 8 }}>
                    <input placeholder="value" value={o.value} onChange={e => setOption(i, { value: e.target.value })}
                      style={{ width: 100, height: 40, padding: '0 12px', background: 'var(--color-surface-muted)', border: '1px solid transparent', borderRadius: 10, fontSize: 14, color: 'var(--color-text)', outline: 'none' }} />
                    <input placeholder="Label EN" value={o.label_en} onChange={e => setOption(i, { label_en: e.target.value })}
                      style={{ flex: 1, height: 40, padding: '0 12px', background: 'var(--color-surface-muted)', border: '1px solid transparent', borderRadius: 10, fontSize: 14, color: 'var(--color-text)', outline: 'none' }} />
                    <input placeholder="Label BN" value={o.label_bn || ''} onChange={e => setOption(i, { label_bn: e.target.value })}
                      style={{ flex: 1, height: 40, padding: '0 12px', background: 'var(--color-surface-muted)', border: '1px solid transparent', borderRadius: 10, fontSize: 14, color: 'var(--color-text)', outline: 'none' }} />
                    <button type="button" onClick={() => removeOption(i)} style={{ width: 40, height: 40, borderRadius: 10, border: '1px solid var(--color-border)', background: 'transparent', color: 'var(--color-danger)', cursor: 'pointer' }}><Trash2 size={14} /></button>
                  </div>
                ))}
                <Button variant="outline" size="sm" type="button" icon={Plus} onClick={addOption}>
                  {lang === 'bn' ? 'বিকল্প যোগ' : 'Add option'}
                </Button>
              </div>
            </div>
          )}

          <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer' }}>
            <input type="checkbox" checked={form.is_required} onChange={e => setForm({ ...form, is_required: e.target.checked })} />
            <span style={{ fontSize: 14, color: 'var(--color-text)' }}>{lang === 'bn' ? 'আবশ্যক' : 'Required'}</span>
          </label>

          <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer' }}>
            <input type="checkbox" checked={form.is_red_flag} onChange={e => setForm({ ...form, is_red_flag: e.target.checked })} />
            <span style={{ fontSize: 14, color: 'var(--color-text)' }}>{lang === 'bn' ? 'সতর্ক সংকেত হিসেবে চিহ্নিত' : 'Mark as red flag'}</span>
          </label>

          {supportsTrigger && (
            <div>
              <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--color-text)', marginBottom: 6, display: 'block' }}>
                {lang === 'bn' ? 'ট্রিগার মান' : 'Trigger value'}
              </label>
              <select
                value={form.red_flag_trigger_value}
                onChange={e => setForm({ ...form, red_flag_trigger_value: e.target.value })}
                style={{ width: '100%', height: 48, padding: '0 14px', background: 'var(--color-surface-muted)', border: '1px solid transparent', borderRadius: 12, fontSize: 15, color: 'var(--color-text)', outline: 'none', appearance: 'none', cursor: 'pointer' }}
              >
                {(TRIGGER_VALUES[form.answer_type] || []).map(v => <option key={v.value} value={v.value}>{v.label}</option>)}
              </select>
            </div>
          )}

          <div style={{ display: 'flex', gap: 10, marginTop: 4 }}>
            <Button variant="outline" full type="button" onClick={() => setShowModal(false)}>{lang === 'bn' ? 'বাতিল' : 'Cancel'}</Button>
            <Button full type="submit" isLoading={saving}>{editTarget ? (lang === 'bn' ? 'আপডেট' : 'Update') : (lang === 'bn' ? 'যোগ' : 'Add')}</Button>
          </div>
        </form>
      </Modal>
    </AppShell>
  )
}

export default QuestionsPage
