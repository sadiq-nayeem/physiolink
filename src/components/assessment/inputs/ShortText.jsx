import Input from '../../ui/Input'

const ShortText = ({ value, onChange, lang = 'en' }) => (
  <Input
    placeholder={lang === 'bn' ? 'উত্তর' : 'Answer'}
    value={value ?? ''}
    onChange={e => onChange(e.target.value)}
  />
)

export default ShortText
