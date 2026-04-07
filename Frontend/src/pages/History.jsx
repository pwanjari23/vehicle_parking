import { useState, useEffect, useMemo } from 'react'
import api from '../utils/api'
import { Card } from '../components/ui/Card'
import { Badge } from '../components/ui/Badge'
import { Table } from '../components/ui/Table'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'
import { Search, History as HistoryIcon, Download, Car, Bike, ChevronLeft, ChevronRight } from 'lucide-react'

const ITEMS_PER_PAGE = 15

export default function History() {
  const [history, setHistory] = useState([])
  const [searchQuery, setSearchQuery] = useState('')
  const [currentPage, setCurrentPage] = useState(1)

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const res = await api.get('/transactions/history')
        setHistory(res.data)
      } catch (error) {
        console.error('Failed to fetch history', error)
      }
    }
    fetchHistory()
  }, [])

  const filteredHistory = useMemo(() => {
    return history.filter(item => 
      item.vehicleNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.id.toString().includes(searchQuery)
    )
  }, [history, searchQuery])

  const paginatedHistory = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE
    return filteredHistory.slice(start, start + ITEMS_PER_PAGE)
  }, [filteredHistory, currentPage])

  const totalPages = Math.ceil(filteredHistory.length / ITEMS_PER_PAGE)

  const handleExport = () => {
    const csvRows = [
      ['ID', 'Vehicle Number', 'Type', 'Area', 'Slot', 'Entry Time', 'Exit Time', 'Fee']
    ]
    
    filteredHistory.forEach(item => {
      csvRows.push([
        item.id,
        item.vehicleNumber,
        item.type,
        item.section,
        item.slotNumber,
        new Date(item.entryTime).toLocaleString(),
        item.exitTime ? new Date(item.exitTime).toLocaleString() : 'Active',
        item.fee ? `Rs ${item.fee}` : '-'
      ])
    })
    
    const csvContent = "data:text/csv;charset=utf-8," + csvRows.map(e => e.join(",")).join("\n")
    const encodedUri = encodeURI(csvContent)
    const link = document.createElement("a")
    link.setAttribute("href", encodedUri)
    link.setAttribute("download", "transaction_history.csv")
    document.body.appendChild(link)
    link.click()
  }

  return (
    <div className="space-y-6 pb-24 max-w-7xl mx-auto px-4">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 py-4">
        <div>
           <h1 className="text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
              Transaction History
              <Badge variant="warning" className="text-[10px] py-0.5 font-bold uppercase tracking-wider">Log</Badge>
           </h1>
           <p className="text-slate-500 text-xs font-medium">Complete record of all vehicle entries and exits.</p>
        </div>
        
        <div className="flex gap-2">
           <Button onClick={handleExport} size="sm" className="bg-slate-900 text-white rounded-xl px-4 py-2.5 font-bold text-xs flex items-center gap-2 shrink-0">
             <Download size={14} /> Export CSV
           </Button>
        </div>
      </div>

      <Card className="border-none shadow-xl ring-1 ring-slate-200/60 bg-white/95 backdrop-blur-md rounded-2xl p-4 sticky top-4 z-40">
        <div className="relative group">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
          <input 
             type="text" 
             placeholder="Search by Vehicle Number or Transaction ID..." 
             value={searchQuery}
             onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }}
             className="w-full bg-slate-50 border border-slate-100 rounded-xl pl-10 pr-4 py-3 text-xs font-bold focus:ring-2 focus:ring-indigo-500/20 transition-all outline-none"
          />
        </div>
      </Card>

      <div className="bg-white rounded-2xl shadow-sm ring-1 ring-slate-200/60 overflow-hidden">
        <Table 
           headers={['Txn ID', 'Vehicle', 'Type', 'Location', 'Entry', 'Exit', 'Fee', 'Status']}
           rows={paginatedHistory.map(row => [
             <span className="font-mono text-xs font-bold text-slate-900">#{row.id}</span>,
             <span className="font-bold text-slate-900 uppercase">{row.vehicleNumber}</span>,
             <div className="flex items-center gap-1.5 text-slate-500 text-xs font-bold">
                {row.type === '4W' ? <Car size={14} /> : <Bike size={14} />} {row.type}
             </div>,
             <div className="flex flex-col">
                <span className="text-xs font-bold text-slate-900">{row.section}</span>
                <span className="text-[10px] font-medium text-slate-500 uppercase">Slot {row.slotNumber}</span>
             </div>,
             <div className="flex flex-col">
                <span className="text-xs font-bold text-slate-900">{new Date(row.entryTime).toLocaleDateString()}</span>
                <span className="text-[10px] font-medium text-slate-500">{new Date(row.entryTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
             </div>,
             row.exitTime ? (
               <div className="flex flex-col">
                  <span className="text-xs font-bold text-slate-900">{new Date(row.exitTime).toLocaleDateString()}</span>
                  <span className="text-[10px] font-medium text-slate-500">{new Date(row.exitTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
               </div>
             ) : (
               <span className="text-xs font-bold text-slate-400">-</span>
             ),
             <span className="font-bold text-slate-900">{row.fee ? `₹${row.fee}` : '-'}</span>,
              <div className="flex flex-col gap-1">
                <Badge variant={row.exitTime ? 'success' : 'warning'} className="text-[9px] uppercase tracking-wider">
                  {row.exitTime ? 'Completed' : 'Active'}
                </Badge>
                {row.exitTime && (
                  <span className={`text-[8px] font-black uppercase tracking-widest text-center px-1 py-0.5 rounded-sm ${
                    row.paymentStatus === 'paid' ? "bg-emerald-100 text-emerald-700" : "bg-red-100 text-red-700"
                  }`}>
                    {row.paymentStatus}
                  </span>
                )}
              </div>
           ])}
        />
        
        {paginatedHistory.length === 0 && (
          <div className="py-16 text-center flex flex-col items-center">
             <HistoryIcon size={32} className="text-slate-300 mb-3" />
             <p className="text-sm font-bold text-slate-500">No transactions found</p>
          </div>
        )}
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-between py-2">
           <p className="text-xs font-bold text-slate-500">Page {currentPage} of {totalPages}</p>
           <div className="flex gap-2">
              <Button variant="secondary" onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))} disabled={currentPage === 1} size="sm"><ChevronLeft size={16} /></Button>
              <Button variant="secondary" onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))} disabled={currentPage === totalPages} size="sm"><ChevronRight size={16} /></Button>
           </div>
        </div>
      )}
    </div>
  )
}
