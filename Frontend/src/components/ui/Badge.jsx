import { twMerge } from 'tailwind-merge'

export const Badge = ({ children, variant = 'primary', className }) => {
  const variants = {
    primary: 'bg-slate-100 text-slate-700',
    success: 'bg-green-50 text-green-700 border border-green-200',
    danger: 'bg-red-50 text-red-700 border border-red-200',
    warning: 'bg-amber-50 text-amber-700 border border-amber-200',
    info: 'bg-blue-50 text-blue-700 border border-blue-200',
  }

  return (
    <span className={twMerge(
      'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium uppercase tracking-wider',
      variants[variant],
      className
    )}>
      {children}
    </span>
  )
}
