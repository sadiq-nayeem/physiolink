const Card = ({
  children,
  className = '',
  padding = 'md',
  onClick,
  ...props
}) => {
  const paddings = {
    none: '',
    sm: 'p-4',
    md: 'p-6',
    lg: 'p-8',
  }

  const baseStyles = 'bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm'

  if (onClick) {
    return (
      <button
        className={`${baseStyles} ${paddings[padding]} ${className} hover:border-primary/50 hover:shadow-md transition-all text-left`}
        onClick={onClick}
        {...props}
      >
        {children}
      </button>
    )
  }

  return (
    <div className={`${baseStyles} ${paddings[padding]} ${className}`} {...props}>
      {children}
    </div>
  )
}

export default Card
