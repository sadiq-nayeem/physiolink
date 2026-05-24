const Sparkline = ({ data, width = 300, height = 56, id }) => {
  if (!data || !data.length) return null
  const gradId = `sg-${id || 'default'}`
  const max = Math.max(...data, 1)
  const padX = 7
  const step = (width - padX * 2) / (data.length - 1)
  const pts = data.map((v, i) => [padX + i * step, height - (v / max) * (height - 6) - 2])
  const line = pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ')
  const area = `${line} L${pts[pts.length - 1][0].toFixed(1)},${height} L${pts[0][0].toFixed(1)},${height} Z`
  const [lx, ly] = pts[pts.length - 1]

  return (
    <svg
      width="100%"
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      preserveAspectRatio="none"
      style={{ display: 'block', maxWidth: '100%' }}
    >
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="var(--color-primary)" stopOpacity="0.2" />
          <stop offset="100%" stopColor="var(--color-primary)" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={area} fill={`url(#${gradId})`} />
      <path d={line} fill="none" stroke="var(--color-primary)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
      <circle cx={lx} cy={ly} r={6} fill="var(--color-primary)" opacity="0.2" />
      <circle cx={lx} cy={ly} r={3.5} fill="var(--color-primary)" stroke="var(--color-surface)" strokeWidth={2} vectorEffect="non-scaling-stroke" />
    </svg>
  )
}

export default Sparkline
