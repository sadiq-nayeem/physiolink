const DateInput = ({ value, onChange }) => (
  <input
    type="date"
    value={value ?? ''}
    onChange={e => onChange(e.target.value || null)}
    style={{
      width: '100%', height: 48, padding: '0 14px',
      background: 'var(--color-surface-muted)',
      border: '1px solid transparent', borderRadius: 12,
      fontSize: 15, color: 'var(--color-text)', outline: 'none',
      fontFamily: 'inherit',
    }}
  />
)

export default DateInput
