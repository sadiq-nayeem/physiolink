import Textarea from '../../ui/Textarea'

const LongText = ({ value, onChange, lang = 'en' }) => (
  <Textarea
    placeholder={lang === 'bn' ? 'বিস্তারিত লিখুন…' : 'Write your answer…'}
    value={value ?? ''}
    onChange={e => onChange(e.target.value)}
  />
)

export default LongText
