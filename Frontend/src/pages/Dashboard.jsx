import { useParking } from '../context/ParkingContext'
import { Card, CardContent } from '../components/ui/Card'
import { Badge } from '../components/ui/Badge'
import { Table } from '../components/ui/Table'
import { 
  Users, 
  CheckCircle2, 
  Clock, 
  IndianRupee,
  ArrowUpRight,
  ArrowDownRight,
  TrendingUp,
  Activity,
  PlusCircle,
  MinusCircle,
  Calendar
} from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell,
  PieChart,
  Pie
} from 'recharts'
import { twMerge } from 'tailwind-merge'
import { Link } from 'react-router-dom'

// Mock trend data for visualization
const trendData = [
  { time: '08:00', occupancy: 12, revenue: 120 },
  { time: '10:00', occupancy: 25, revenue: 250 },
  { time: '12:00', occupancy: 42, revenue: 480 },
  { time: '14:00', occupancy: 38, revenue: 410 },
  { time: '16:00', occupancy: 45, revenue: 520 },
  { time: '18:00', occupancy: 55, revenue: 680 },
  { time: '20:00', occupancy: 48, revenue: 590 },
]

const vehicleDistribution = [
  { name: '4-Wheelers', value: 65, color: '#6366f1' },
  { name: '2-Wheelers', value: 35, color: '#10b981' },
]


export default function Dashboard() {
  const { stats, transactions } = useParking()


  const statCards = [
    { label: 'Total Capacity', value: stats.totalSlots, icon: Users, color: 'text-blue-600', bg: 'bg-blue-50', trend: '+2 slots added' },
    { label: 'Available Now', value: stats.availableSlots, icon: CheckCircle2, color: 'text-emerald-600', bg: 'bg-emerald-50', trend: '↑ 12% vs yesterday' },
    { label: 'Occupied Now', value: stats.occupiedSlots, icon: Clock, color: 'text-red-600', bg: 'bg-red-50', trend: '↑ 5% avg duration' },
    { label: 'Total Revenue', value: `₹${stats.revenue}`, icon: IndianRupee, color: 'text-indigo-600', bg: 'bg-indigo-50', trend: '↑ 24% this week' },
  ]


  const recentRows = transactions.slice(0, 5).map(t => [
    <span className="font-mono font-medium text-slate-700">{t.vehicleNo}</span>,
    <Badge variant={t.type === '4W' ? 'info' : 'primary'}>{t.type}</Badge>,
    new Date(t.entryTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    <Badge variant={t.status === 'active' ? 'warning' : 'success'}>
      {t.status.charAt(0).toUpperCase() + t.status.slice(1)}
    </Badge>,
    <span className="font-semibold text-slate-800">{t.fee ? `₹${t.fee}` : '—'}</span>
  ])

  return (
    <div className="space-y-8 pb-12">
      <motion.div 
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        className="flex flex-col md:flex-row md:items-center justify-between gap-4"
      >
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
            System Overview 
            <Badge variant="success" className="h-fit py-0 ml-2 animate-pulse">Live</Badge>
          </h1>
          <p className="text-slate-500 mt-1 flex items-center gap-2">
            <Calendar size={14} /> {new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}
          </p>
        </div>
        <div className="flex items-center gap-3">
           <Link to="/parking">
            <button className="flex items-center gap-2 px-4 py-2.5 bg-slate-900 text-white rounded-xl hover:bg-slate-800 transition-all shadow-lg shadow-slate-200 group active:scale-95">
              <PlusCircle size={20} className="group-hover:rotate-90 transition-transform" />
              <span className="font-semibold">Manage Parking</span>
            </button>
           </Link>
        </div>
      </motion.div>


      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <AnimatePresence>
          {statCards.map((stat, idx) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
              whileHover={{ y: -5 }}
            >
              <Card className="relative overflow-hidden group border-none shadow-sm hover:shadow-xl transition-all duration-300 ring-1 ring-slate-100">
                <div className={twMerge('absolute top-0 right-0 w-24 h-24 -mr-8 -mt-8 rounded-full opacity-10 group-hover:scale-110 transition-transform duration-500', stat.bg)} />
                <CardContent className="flex items-start gap-4 p-6">
                  <div className={twMerge('w-12 h-12 rounded-2xl flex items-center justify-center shadow-sm shrink-0', stat.bg)}>
                    <stat.icon size={24} className={stat.color} />
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm font-semibold text-slate-500 tracking-wider uppercase">{stat.label}</p>
                    <div className="flex items-baseline gap-2">
                      <p className="text-3xl font-black text-slate-900">{stat.value}</p>
                    </div>
                    <p className="text-xs font-medium text-emerald-600 flex items-center gap-1">
                      <TrendingUp size={12} /> {stat.trend}
                    </p>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="lg:col-span-2"
        >
          <Card className="border-none shadow-sm ring-1 ring-slate-100 overflow-hidden">
            <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-slate-900">Occupancy Trends</h3>
                <p className="text-sm text-slate-500">Peak hour analysis for last 12 hours</p>
              </div>
              <Activity size={20} className="text-slate-300" />
            </div>
            <div className="p-6 h-[320px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={trendData}>
                  <defs>
                    <linearGradient id="colorOccupancy" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis 
                    dataKey="time" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fill: '#94a3b8', fontSize: 12 }} 
                    dy={10}
                  />
                  <YAxis 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fill: '#94a3b8', fontSize: 12 }}
                  />
                  <Tooltip 
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="occupancy" 
                    stroke="#6366f1" 
                    strokeWidth={3}
                    fillOpacity={1} 
                    fill="url(#colorOccupancy)" 
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          <Card className="h-full border-none shadow-sm ring-1 ring-slate-100 flex flex-col">
            <div className="px-6 py-5 border-b border-slate-100">
              <h3 className="text-lg font-bold text-slate-900">Vehicle Types</h3>
              <p className="text-sm text-slate-500">Distribution of active parkings</p>
            </div>
            <div className="p-6 flex-1 flex flex-col justify-center gap-8">
              <div className="h-[200px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={vehicleDistribution}
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {vehicleDistribution.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="space-y-3">
                {vehicleDistribution.map(item => (
                  <div key={item.name} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                      <span className="text-sm font-medium text-slate-600">{item.name}</span>
                    </div>
                    <span className="text-sm font-bold text-slate-900">{item.value}%</span>
                  </div>
                ))}
              </div>
            </div>
          </Card>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="lg:col-span-2"
        >
          <Card className="border-none shadow-sm ring-1 ring-slate-100">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900">Recent Activity</h3>
              <Link to="/history" className="text-sm font-semibold text-indigo-600 hover:text-indigo-700 hover:underline transition-all">View All Activity</Link>
            </div>
            <div className="overflow-hidden">
              <Table 
                headers={['Vehicle No', 'Type', 'Entry Time', 'Status', 'Fee']}
                rows={recentRows}
              />
            </div>
          </Card>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
        >
          <Card className="h-full border-none shadow-sm ring-1 ring-slate-100">
            <div className="px-6 py-5 border-b border-slate-100">
              <h3 className="text-lg font-bold text-slate-900">Quick Actions</h3>
            </div>
            <CardContent className="p-6 space-y-4">
              <Link to="/parking" className="block group">
                <div className="w-full flex items-center justify-between p-4 rounded-2xl border border-slate-100 hover:border-blue-200 hover:bg-blue-50 transition-all">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-blue-100/50 rounded-xl flex items-center justify-center text-blue-600 group-hover:bg-blue-600 group-hover:text-white transition-all duration-300">
                      <PlusCircle size={24} />
                    </div>
                    <div className="text-left">
                      <p className="font-bold text-slate-900">Vehicle Parking</p>
                      <p className="text-xs text-slate-500">Manage slots & entries</p>
                    </div>
                  </div>
                  <ArrowUpRight size={20} className="text-slate-300 group-hover:text-blue-600 group-hover:translate-x-1 group-hover:-translate-y-1 transition-all" />
                </div>
              </Link>

              <Link to="/exit" className="block group">
                <div className="w-full flex items-center justify-between p-4 rounded-2xl border border-slate-100 hover:border-red-200 hover:bg-red-50 transition-all">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-red-100/50 rounded-xl flex items-center justify-center text-red-600 group-hover:bg-red-600 group-hover:text-white transition-all duration-300">
                      <MinusCircle size={24} />
                    </div>
                    <div className="text-left">
                      <p className="font-bold text-slate-900">Process Exit</p>
                      <p className="text-xs text-slate-500">Calculate fee & vacate</p>
                    </div>
                  </div>
                  <ArrowDownRight size={20} className="text-slate-300 group-hover:text-red-600 group-hover:translate-x-1 group-hover:translate-y-1 transition-all" />
                </div>
              </Link>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  )
}
