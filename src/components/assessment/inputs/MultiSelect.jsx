import { Check } from 'lucide-react'

const MultiSelect = ({ question, value, onChange, lang = 'en' }) => {
  const options = question?.options || []
  const selected = Array.isArray(value) ? value : []
  const toggle = (v) => {
    const next = selected.includes(v) ? selected.filter(x => x !== v) : [...selected, v]
    onChange(next)
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      {options.map(opt => {
        const sel = selected.includes(opt.value)
        return (
          <button
            key={opt.value}
            type="button"
            onClick={() => toggle(opt.value)}
            style={{
              display: 'flex', alignItems: 'center', gap: 12,
              padding: '12px 14px',
              background: sel ? 'var(--color-primary-soft)' : 'var(--color-surface)',
              border: `1px solid ${sel ? 'var(--color-primary)' : 'var(--color-border)'}`,
              borderRadius: 12,
              cursor: 'pointer', textAlign: 'left', outline: 'none',
              fontSize: 14, color: 'var(--color-text)', fontWeight: 500,
            }}
          >
            <div style={{
              width: 20, height: 20, borderRadius: 6, flexShrink: 0,
              background: sel ? 'var(--color-primary)' : 'transparent',
              border: `1.5px solid ${sel ? 'var(--color-primary)' : 'var(--color-border-strong)'}`,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              {sel && <Check size={12} color="#fff" strokeWidth={2.8} />}
            </div>
            <span>{lang === 'bn' && opt.label_bn ? opt.label_bn : opt.label_en}</span>
          </button>
        )
      })}
    </div>
  )
}

export default MultiSelect
