import { twMerge } from 'tailwind-merge'

export const Card = ({ children, className, ...props }) => {
  return (
    <div 
      className={twMerge(
        'bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden',
        className
      )}
      {...props}
    >
      {children}
    </div>
  )
}

export const CardHeader = ({ title, subtitle, action, className }) => (
  <div className={twMerge('px-6 py-4 border-b border-slate-100 flex items-center justify-between', className)}>
    <div>
      <h3 className="text-lg font-semibold text-slate-900">{title}</h3>
      {subtitle && <p className="text-sm text-slate-500">{subtitle}</p>}
    </div>
    {action && <div>{action}</div>}
  </div>
)

export const CardContent = ({ children, className }) => (
  <div className={twMerge('p-6', className)}>
    {children}
  </div>
)
