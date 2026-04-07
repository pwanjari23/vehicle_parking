import { forwardRef } from 'react'
import { twMerge } from 'tailwind-merge'

export const Input = forwardRef(({ 
  label, 
  error, 
  className, 
  icon: Icon,
  ...props 
}, ref) => {
  return (
    <div className="flex flex-col gap-1.5 w-full">
      {label && (
        <label className="text-sm font-medium text-slate-700 ml-1">
          {label}
        </label>
      )}
      <div className="relative group">
        {Icon && (
          <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-slate-900 transition-colors">
            <Icon size={18} />
          </div>
        )}
        <input
          ref={ref}
          className={twMerge(
            'w-full bg-white border border-slate-200 text-slate-900 text-sm rounded-xl px-4 py-2.5 transition-all outline-none',
            'focus:border-slate-900 focus:ring-4 focus:ring-slate-900/5',
            'placeholder:text-slate-400',
            Icon && 'pl-10',
            error && 'border-red-500 focus:border-red-500 focus:ring-red-500/5',
            className
          )}
          {...props}
        />
      </div>
      {error && (
        <span className="text-xs text-red-500 ml-1 font-medium italic">
          {error}
        </span>
      )}
    </div>
  )
})

Input.displayName = 'Input'
