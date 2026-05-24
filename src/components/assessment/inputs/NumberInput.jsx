import Input from '../../ui/Input'

const NumberInput = ({ value, onChange, lang = 'en' }) => (
  <Input
    type="number"
    inputMode="numeric"
    placeholder={lang === 'bn' ? 'সংখ্যা' : 'Number'}
    value={value ?? ''}
    onChange={e => {
      const v = e.target.value
      onChange(v === '' ? null : Number(v))
    }}
  />
)

export default NumberInput
