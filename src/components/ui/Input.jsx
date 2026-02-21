const Input = ({
  label,
  icon: Icon,
  error,
  className = '',
  containerClassName = '',
  ...props
}) => {
  return (
    <div className={`flex flex-col gap-2 ${containerClassName}`}>
      {label && (
        <label className="text-sm font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-2">
          {Icon && <Icon className="text-lg text-slate-400" size={18} />}
          {label}
        </label>
      )}
      <div className="relative">
        {Icon && !label && (
          <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
            <Icon size={20} />
          </div>
        )}
        <input
          className={`w-full h-14 px-4 text-base rounded-lg border bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder:text-slate-400 transition-colors focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none ${Icon && !label ? 'pl-12' : ''} ${error ? 'border-red-500' : 'border-slate-300 dark:border-slate-700'} ${className}`}
          {...props}
        />
      </div>
      {error && (
        <p className="text-xs text-red-500 flex items-center gap-1">
          {error}
        </p>
      )}
    </div>
  )
}

export default Input
