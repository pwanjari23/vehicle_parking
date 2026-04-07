import { NavLink } from 'react-router-dom'
import { 
  LayoutDashboard, 
  ParkingSquare, 
  Layers,
  Settings 
} from 'lucide-react'
import { twMerge } from 'tailwind-merge'

const menuItems = [
  { icon: LayoutDashboard, label: 'Ops', path: '/' },
  { icon: ParkingSquare, label: 'Parking', path: '/parking' },
  { icon: Layers, label: 'Lots', path: '/lots' },
]

export const BottomNav = () => {
  return (
    <div className="lg:hidden fixed bottom-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-xl border-t border-slate-100 px-6 py-3 flex items-center justify-between shadow-2xl">
      {menuItems.map((item) => (
        <NavLink
          key={item.path}
          to={item.path}
          className={({ isActive }) => twMerge(
            'flex flex-col items-center gap-1.5 p-2 rounded-2xl transition-all duration-300 relative min-w-[70px]',
            isActive 
              ? 'text-indigo-600' 
              : 'text-slate-400'
          )}
        >
          {({ isActive }) => (
            <>
              <item.icon size={22} strokeWidth={isActive ? 2.5 : 2} />
              <span className="text-[9px] font-black uppercase tracking-widest leading-none truncate">
                {item.label}
              </span>
              {isActive && (
                <div className="absolute -top-3 w-8 h-1 bg-indigo-600 rounded-full" />
              )}
            </>
          )}
        </NavLink>
      ))}
      <NavLink
        to="/settings"
        className={({ isActive }) => twMerge(
          'flex flex-col items-center gap-1.5 p-2 rounded-2xl transition-all duration-300 relative min-w-[70px]',
          isActive ? 'text-indigo-600' : 'text-slate-400'
        )}
      >
        {({ isActive }) => (
          <>
            <Settings size={22} strokeWidth={isActive ? 2.5 : 2} />
            <span className="text-[9px] font-black uppercase tracking-widest leading-none text-center">Set</span>
          </>
        )}
      </NavLink>
    </div>
  )
}
