const UNITS_EN = [
  { value: 'days', label: 'Days' },
  { value: 'weeks', label: 'Weeks' },
  { value: 'months', label: 'Months' },
  { value: 'years', label: 'Years' },
]
const UNITS_BN = [
  { value: 'days', label: 'দিন' },
  { value: 'weeks', label: 'সপ্তাহ' },
  { value: 'months', label: 'মাস' },
  { value: 'years', label: 'বছর' },
]

const DurationInput = ({ value, onChange, lang = 'en' }) => {
  const v = value && typeof value === 'object' ? value : { amount: '', unit: 'days' }
  const units = lang === 'bn' ? UNITS_BN : UNITS_EN

  const set = (patch) => onChange({ ...v, ...patch })

  return (
    <div style={{ display: 'flex', gap: 10 }}>
      <input
        type="number"
        inputMode="numeric"
        min="0"
        placeholder={lang === 'bn' ? 'কত' : 'How many'}
        value={v.amount ?? ''}
        onChange={e => set({ amount: e.target.value === '' ? '' : Number(e.target.value) })}
        style={{
          flex: 1, height: 48, padding: '0 14px',
          background: 'var(--color-surface-muted)',
          border: '1px solid transparent', borderRadius: 12,
          fontSize: 15, color: 'var(--color-text)', outline: 'none',
        }}
      />
      <select
        value={v.unit}
        onChange={e => set({ unit: e.target.value })}
        style={{
          width: 130, height: 48, padding: '0 14px',
          background: 'var(--color-surface-muted)',
          border: '1px solid transparent', borderRadius: 12,
          fontSize: 15, color: 'var(--color-text)', outline: 'none',
          appearance: 'none', cursor: 'pointer',
        }}
      >
        {units.map(u => <option key={u.value} value={u.value}>{u.label}</option>)}
      </select>
    </div>
  )
}

export default DurationInput
