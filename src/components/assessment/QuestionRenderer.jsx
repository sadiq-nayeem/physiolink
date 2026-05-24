import PainScale from './inputs/PainScale'
import SingleSelect from './inputs/SingleSelect'
import MultiSelect from './inputs/MultiSelect'
import YesNo from './inputs/YesNo'
import YesNoUnsure from './inputs/YesNoUnsure'
import NumberInput from './inputs/NumberInput'
import DurationInput from './inputs/DurationInput'
import ShortText from './inputs/ShortText'
import LongText from './inputs/LongText'
import BodyRegion from './inputs/BodyRegion'
import DateInput from './inputs/DateInput'

// Evaluate red_flag_trigger against answer value.
// Trigger shapes: { equals: 'yes' } | { in: ['yes','unsure'] } | { gte: 7 } | { lte: 2 }
export const triggerHits = (trigger, value) => {
  if (!trigger || value == null) return false
  if (trigger.equals !== undefined) return value === trigger.equals
  if (Array.isArray(trigger.in)) return trigger.in.includes(value)
  if (trigger.gte !== undefined) return typeof value === 'number' && value >= trigger.gte
  if (trigger.lte !== undefined) return typeof value === 'number' && value <= trigger.lte
  return false
}

const QuestionRenderer = ({ question, value, onChange, lang = 'en' }) => {
  const dangerOnYes = !!question?.is_red_flag

  const renderInput = () => {
    switch (question.answer_type) {
      case 'pain_scale':    return <PainScale     value={value} onChange={onChange} />
      case 'single_select': return <SingleSelect  question={question} value={value} onChange={onChange} lang={lang} />
      case 'multi_select':  return <MultiSelect   question={question} value={value} onChange={onChange} lang={lang} />
      case 'yes_no':        return <YesNo         value={value} onChange={onChange} lang={lang} dangerOnYes={dangerOnYes} />
      case 'yes_no_unsure': return <YesNoUnsure   value={value} onChange={onChange} lang={lang} dangerOnYes={dangerOnYes} />
      case 'number':        return <NumberInput   value={value} onChange={onChange} lang={lang} />
      case 'duration':      return <DurationInput value={value} onChange={onChange} lang={lang} />
      case 'short_text':    return <ShortText     value={value} onChange={onChange} lang={lang} />
      case 'long_text':     return <LongText      value={value} onChange={onChange} lang={lang} />
      case 'body_region':   return <BodyRegion    value={value} onChange={onChange} lang={lang} />
      case 'date':          return <DateInput     value={value} onChange={onChange} />
      default: return <div style={{ color: 'var(--color-text-muted)', fontSize: 13 }}>Unsupported type: {question.answer_type}</div>
    }
  }

  const labelText = lang === 'bn' && question.text_bn ? question.text_bn : question.text_en

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 6 }}>
        <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--color-text)', lineHeight: 1.4 }}>
          {labelText}
        </span>
        {question.is_required && <span style={{ color: 'var(--color-danger)', fontSize: 14, lineHeight: 1.4 }}>*</span>}
      </div>
      {renderInput()}
    </div>
  )
}

export default QuestionRenderer
