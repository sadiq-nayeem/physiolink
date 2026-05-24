const PILL = (sel, danger) => ({
  flex: 1, height: 48, borderRadius: 12,
  background: sel ? (danger ? 'var(--color-danger)' : 'var(--color-primary)') : 'var(--color-surface)',
  color: sel ? '#fff' : 'var(--color-text)',
  border: `1px solid ${sel ? (danger ? 'var(--color-danger)' : 'var(--color-primary)') : 'var(--color-border)'}`,
  fontSize: 14, fontWeight: 600, cursor: 'pointer', outline: 'none',
})

const YesNoUnsure = ({ value, onChange, lang = 'en', dangerOnYes = false }) => {
  const labels = lang === 'bn'
    ? { yes: 'হ্যাঁ', no: 'না', unsure: 'নিশ্চিত নই' }
    : { yes: 'Yes', no: 'No', unsure: 'Not sure' }
  return (
    <div style={{ display: 'flex', gap: 8 }}>
      <button type="button" onClick={() => onChange('yes')}    style={PILL(value === 'yes', dangerOnYes)}>{labels.yes}</button>
      <button type="button" onClick={() => onChange('no')}     style={PILL(value === 'no', false)}>{labels.no}</button>
      <button type="button" onClick={() => onChange('unsure')} style={PILL(value === 'unsure', false)}>{labels.unsure}</button>
    </div>
  )
}

export default YesNoUnsure
