const Textarea = ({
  label,
  error,
  className = '',
  containerClassName = '',
  ...props
}) => {
  return (
    <div className={`flex flex-col gap-2 ${containerClassName}`}>
      {label && (
        <label className="text-sm font-semibold text-slate-700 dark:text-slate-200">
          {label}
        </label>
      )}
      <textarea
        className={`w-full min-h-24 px-4 py-3 text-base rounded-lg border bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder:text-slate-400 transition-colors focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none resize-y ${error ? 'border-red-500' : 'border-slate-300 dark:border-slate-700'} ${className}`}
        {...props}
      />
      {error && (
        <p className="text-xs text-red-500">
          {error}
        </p>
      )}
    </div>
  )
}

export default Textarea
