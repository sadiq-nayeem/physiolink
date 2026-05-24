const HUES = [160, 220, 280, 40]

const Avatar = ({ name = '?', size = 40, className = '', style: extraStyle }) => {
  const initials = (name || '?')
    .split(' ')
    .map(w => w[0] || '')
    .slice(0, 2)
    .join('')
    .toUpperCase()

  const hash = [...(name || '')].reduce((a, c) => a + c.charCodeAt(0), 0)
  const hue = HUES[hash % HUES.length]

  return (
    <div
      className={className}
      style={{
        width: size, height: size, borderRadius: '50%', flexShrink: 0,
        background: `oklch(90% 0.06 ${hue})`,
        color: `oklch(35% 0.12 ${hue})`,
        display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
        fontSize: size * 0.36, fontWeight: 700, letterSpacing: '-0.02em',
        ...extraStyle,
      }}
    >
      {initials}
    </div>
  )
}

export default Avatar
