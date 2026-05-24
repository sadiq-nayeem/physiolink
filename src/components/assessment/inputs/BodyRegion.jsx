const REGIONS_EN = [
  'Head', 'Neck', 'Upper back', 'Lower back',
  'Shoulder', 'Elbow', 'Wrist / Hand',
  'Hip', 'Knee', 'Ankle / Foot',
  'Chest', 'Abdomen', 'Other',
]
const REGIONS_BN = [
  'মাথা', 'ঘাড়', 'উপরের পিঠ', 'কোমর',
  'কাঁধ', 'কনুই', 'কব্জি / হাত',
  'নিতম্ব', 'হাঁটু', 'গোড়ালি / পা',
  'বুক', 'পেট', 'অন্যান্য',
]

const BodyRegion = ({ value, onChange, lang = 'en' }) => {
  const labels = lang === 'bn' ? REGIONS_BN : REGIONS_EN
  return (
    <select
      value={value ?? ''}
      onChange={e => onChange(e.target.value || null)}
      style={{
        width: '100%', height: 48, padding: '0 14px',
        background: 'var(--color-surface-muted)',
        border: '1px solid transparent', borderRadius: 12,
        fontSize: 15, color: 'var(--color-text)', outline: 'none',
        appearance: 'none', cursor: 'pointer',
      }}
    >
      <option value="">{lang === 'bn' ? 'অঞ্চল নির্বাচন' : 'Select region'}</option>
      {REGIONS_EN.map((en, i) => (
        <option key={en} value={en}>{labels[i]}</option>
      ))}
    </select>
  )
}

export default BodyRegion
