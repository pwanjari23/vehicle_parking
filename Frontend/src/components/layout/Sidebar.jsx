import { NavLink } from 'react-router-dom'
import { 
  LayoutDashboard, 
  ParkingSquare, 
  Layers,
  LogOut,
  Settings,
  MapPin,
  CircleParking,
  History
} from 'lucide-react'
import { twMerge } from 'tailwind-merge'

const menuItems = [
  { icon: LayoutDashboard, label: 'Overview', path: '/' },
  { icon: CircleParking, label: 'Manage Parking', path: '/parking' },
  { icon: MapPin, label: 'Manage Areas', path: '/lots' },
  { icon: History, label: 'Log History', path: '/history' },
]

export const Sidebar = () => {
  return (
    <aside className="hidden lg:flex w-64 h-screen bg-white border-r border-slate-100 flex-col sticky top-0 z-50">
      <div className="p-8 pb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-slate-900 rounded-xl flex items-center justify-center text-white shadow-xl shadow-slate-100 ring-4 ring-slate-50 transition-transform hover:scale-105">
            <CircleParking size={22} strokeWidth={2.5} />
          </div>
          <div>
            <h1 className="text-lg font-black text-slate-900 tracking-tight leading-4">ParkSmart</h1>
            <p className="text-[9px] text-slate-400 font-bold uppercase tracking-widest mt-1">Fast. Smart. Parking.</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 px-4 py-8 space-y-1.5 overflow-y-auto custom-scrollbar">
        {menuItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) => twMerge(
              'flex items-center gap-3.5 px-5 py-3.5 rounded-xl transition-all duration-300 group relative',
              isActive 
                ? 'bg-slate-900 text-white shadow-lg shadow-slate-200' 
                : 'text-slate-400 hover:bg-slate-50 hover:text-slate-900'
            )}
          >
            {({ isActive }) => (
              <>
                <item.icon size={18} strokeWidth={isActive ? 2.5 : 2} />
                <span className={twMerge('font-bold text-[10px] uppercase tracking-wider', isActive ? 'text-white' : 'text-slate-500 group-hover:text-slate-900')}>
                  {item.label}
                </span>
                {isActive && <div className="absolute left-0 w-1 h-5 bg-indigo-500 rounded-full mx-1.5" />}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="p-6 space-y-2 border-t border-slate-50">
        <NavLink
          to="/settings"
          className={({ isActive }) => twMerge(
            'flex items-center gap-4 px-5 py-3 rounded-xl transition-all duration-300',
            isActive 
              ? 'bg-slate-900 text-white shadow-lg shadow-slate-200' 
              : 'text-slate-400 hover:bg-slate-50 hover:text-slate-900'
          )}
        >
          {({ isActive }) => (
            <>
              <Settings size={18} strokeWidth={isActive ? 2.5 : 2} />
              <span className="font-bold text-[10px] uppercase tracking-wider">Settings</span>
            </>
          )}
        </NavLink>
        
        <button 
          onClick={() => {
            if (window.confirm('Are you sure you want to sign out?')) {
              localStorage.removeItem('token');
              localStorage.removeItem('user');
              window.location.href = '/login';
            }
          }}
          className="w-full flex items-center justify-between px-5 py-3 rounded-xl text-rose-500 hover:bg-rose-50 transition-all font-bold text-[10px] uppercase tracking-wider group"
        >
          <div className="flex items-center gap-4">
             <LogOut size={18} strokeWidth={2.5} className="group-hover:-translate-x-1 transition-transform" />
             <span>Sign Out</span>
          </div>
        </button>
      </div>
    </aside>
  )
}
