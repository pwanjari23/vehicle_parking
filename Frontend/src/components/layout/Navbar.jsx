import { useState, useEffect } from 'react'
import { Search, Bell, User as UserIcon, ParkingSquare } from 'lucide-react'
import { twMerge } from 'tailwind-merge'
import { Link } from 'react-router-dom'
import axios from 'axios'

export const Navbar = () => {
  const [user, setUser] = useState(null)

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const token = localStorage.getItem('token')
        if (token) {
          const res = await axios.get('http://localhost:5000/api/auth/me', {
            headers: { Authorization: `Bearer ${token}` }
          })
          setUser(res.data)
        }
      } catch (e) {
        console.error('Failed to fetch user:', e)
      }
    }
    fetchUser()
  }, [])

  return (
    <header className="h-20 lg:h-24 bg-white/80 backdrop-blur-md border-b border-slate-100 px-4 lg:px-10 flex items-center justify-between sticky top-0 z-40 transition-all">
      {/* Mobile Logo */}
      <Link to="/" className="lg:hidden flex items-center gap-2">
         <div className="w-9 h-9 bg-slate-900 rounded-xl flex items-center justify-center text-white shadow-xl shadow-indigo-100">
           <ParkingSquare size={20} strokeWidth={2.5} />
         </div>
      </Link>

      <div className="hidden md:block flex-1 max-w-md">
        <div className="relative group">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-600 transition-colors" size={18} />
          <input 
            type="text" 
            placeholder="Search terminal..." 
            className={twMerge(
              'w-full bg-slate-50 border border-slate-100 rounded-xl px-10 py-2.5 text-xs font-bold transition-all outline-none',
              'focus:bg-white focus:border-indigo-100 focus:ring-4 focus:ring-indigo-500/5 placeholder:text-slate-400'
            )}
          />
        </div>
      </div>

      <div className="flex items-center gap-2 lg:gap-4">
        <button className="p-2.5 rounded-xl text-slate-400 hover:bg-indigo-50 hover:text-indigo-600 transition-all relative group">
          <Bell size={20} strokeWidth={2.5} />
          <span className="absolute top-2.5 right-2.5 w-2 h-2 bg-rose-500 rounded-full border-2 border-white ring-2 ring-rose-100 animate-pulse"></span>
        </button>
        
        <div className="flex items-center gap-3 pl-2 lg:pl-4 border-l border-slate-100 group cursor-pointer transition-colors hover:border-indigo-100">
          <div className="text-right hidden sm:block">
            <p className="text-xs font-black text-slate-900 leading-tight">{user ? user.contact : 'Loading...'}</p>
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-0.5">{user ? user.role.toUpperCase() : 'OPS'}</p>
          </div>
          <div className="w-10 h-10 lg:w-12 lg:h-12 bg-slate-50 rounded-xl lg:rounded-2xl flex items-center justify-center text-slate-400 transition-all group-hover:bg-slate-900 group-hover:text-white group-hover:shadow-xl shadow-slate-200 border border-slate-100 overflow-hidden">
             <UserIcon size={20} strokeWidth={2.5} />
          </div>
        </div>
      </div>
    </header>
  )
}
