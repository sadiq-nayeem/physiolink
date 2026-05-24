import { AlertTriangle } from 'lucide-react'

const RedFlagBanner = ({ count, lang = 'en' }) => {
  if (!count) return null
  return (
    <div
      role="alert"
      style={{
        display: 'flex', alignItems: 'flex-start', gap: 10,
        padding: '12px 14px',
        background: 'color-mix(in oklab, var(--color-danger) 12%, transparent)',
        border: '1px solid color-mix(in oklab, var(--color-danger) 40%, transparent)',
        borderRadius: 12,
        color: 'var(--color-danger)',
      }}
    >
      <AlertTriangle size={18} style={{ flexShrink: 0, marginTop: 1 }} />
      <div style={{ fontSize: 13, lineHeight: 1.45 }}>
        <div style={{ fontWeight: 700, marginBottom: 2 }}>
          {lang === 'bn'
            ? `${count}টি সতর্ক সংকেত`
            : `${count} red flag${count > 1 ? 's' : ''} triggered`}
        </div>
        <div style={{ color: 'var(--color-text)', opacity: 0.85 }}>
          {lang === 'bn'
            ? 'চিকিৎসা শুরুর আগে রেফারেল বিবেচনা করুন।'
            : 'Consider medical referral before starting treatment.'}
        </div>
      </div>
    </div>
  )
}

export default RedFlagBanner
