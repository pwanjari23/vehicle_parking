import { useState, useMemo, useEffect } from 'react'
import axios from 'axios'
import Barcode from 'react-barcode'
import { load } from '@cashfreepayments/cashfree-js'
import { Card, CardContent } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'
import { Badge } from '../components/ui/Badge'
import { 
  Search, 
  LayoutGrid, 
  List, 
  Plus,
  Car,
  Bike,
  Clock,
  ChevronLeft,
  ChevronRight,
  X,
  CreditCard,
  Banknote,
  ParkingCircle,
  Printer
} from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { twMerge } from 'tailwind-merge'
import { Modal } from '../components/ui/Modal'
import { Table } from '../components/ui/Table'
import api, { createPaymentOrder, verifyPaymentOrder, processVehicleExit, getCheckoutQuote } from '../utils/api'

const ITEMS_PER_PAGE = 24

export default function ParkingSlots() {
  const [slots, setSlots] = useState([])
  const [rates, setRates] = useState({})
  
  const fetchData = async () => {
    try {
      const [slotsRes, areasRes] = await Promise.all([
        api.get('/slots'),
        api.get('/areas')
      ])
      setSlots(slotsRes.data)
      
      const ratesMap = {}
      areasRes.data.forEach(a => {
         ratesMap[a.name] = { '2W': a.rate2W, '4W': a.rate4W }
      })
      setRates(ratesMap)
    } catch (error) {
      console.error(error)
    }
  }

  useEffect(() => {
    fetchData()
  }, [])

  const [viewMode, setViewMode] = useState('grid') 
  const [activeZone, setActiveZone] = useState('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [filterType, setFilterType] = useState('all') 
  const [currentPage, setCurrentPage] = useState(1)

  const [entryDrawer, setEntryDrawer] = useState(null) 
  const [checkoutModal, setCheckoutModal] = useState(null)
  const [paymentMethod, setPaymentMethod] = useState('cash')
  const [receiptData, setReceiptData] = useState(null)

  const zones = useMemo(() => ['all', ...new Set(slots.map(s => s.section))], [slots])

  const filteredSlots = useMemo(() => {
    return slots.filter(slot => {
      const matchesZone = activeZone === 'all' || slot.section === activeZone
      const matchesSearch = slot.slotNumber?.toString().includes(searchQuery) || (slot.vehicleNumber?.toLowerCase() || '').includes(searchQuery.toLowerCase())
      const matchesType = filterType === 'all' || slot.type === filterType
      return matchesZone && matchesSearch && matchesType
    })
  }, [slots, activeZone, searchQuery, filterType])

  const paginatedSlots = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE
    return filteredSlots.slice(start, start + ITEMS_PER_PAGE)
  }, [filteredSlots, currentPage])

  const totalPages = Math.ceil(filteredSlots.length / ITEMS_PER_PAGE)

  const handleSlotClick = async (slot) => {
    if (slot.status === 'available') {
      setEntryDrawer(slot)
    } else {
      try {
        const quoteRes = await getCheckoutQuote(slot.vehicleNumber);
        setCheckoutModal(quoteRes.data);
      } catch (err) {
        const errorMsg = err.response?.data?.message || err.message || 'Unknown error';
        alert(`Checkout details unavailable: ${errorMsg}`);

      }
    }
  }

  const handleEntrySubmit = async (e) => {
    e.preventDefault()
    const formData = new FormData(e.target)
    try {
      const res = await api.post('/entry', {
        vehicleNumber: formData.get('vehicleNo').toUpperCase(),
        type: entryDrawer.type,
        slotId: entryDrawer.id
      })
      setEntryDrawer(null)
      fetchData()
      
      setReceiptData({
         type: 'ENTRY',
         transactionId: res.data.data.transaction.id,
         vehicleNumber: formData.get('vehicleNo').toUpperCase(),
         slotNumber: entryDrawer.slotNumber || entryDrawer.id,
         entryTime: res.data.data.transaction.entryTime
      })
    } catch (err) {
      alert(err.response?.data?.message || 'Error executing entry')
    }
  }

  const handleCheckoutSubmit = async (e) => {
    e.preventDefault()
    const vehicleNumber = checkoutModal.vehicleNumber;

    if (paymentMethod === 'online') {
      try {
         const feePayable = checkoutModal.fee;

         const orderRes = await createPaymentOrder({
           vehicleNumber,
           amount: feePayable
         });

         const { orderId, paymentSessionId } = orderRes;

         const cashfree = await load({ mode: 'sandbox' });
         
         const result = await cashfree.checkout({
            paymentSessionId,
            redirectTarget: "_modal",
         });


         if (result?.error) {
            alert(`Payment cancelled: ${result.error.message || ''}`);
            return;
         }

         if (result?.paymentDetails?.paymentMessage === "Payment finished. Check status.") {
            try {
               const verifyRes = await verifyPaymentOrder(orderId);
               if (verifyRes.data) {
                  setCheckoutModal(null);
                  fetchData();
                  setReceiptData({
                     type: 'EXIT',
                     transactionId: verifyRes.data.id || `TXN-${orderId}`,
                     vehicleNumber: verifyRes.data.vehicle,
                     slotNumber: verifyRes.data.slot,
                     entryTime: checkoutModal.entryTime,
                     fee: verifyRes.data.fee
                  });
               }
            } catch (err) {
               alert(err.response?.data?.message || 'Payment Verification Failed. Contact Support.');
            }
         }
      } catch (err) {
         console.error(err);
         alert(err.response?.data?.message || 'Payment gateway connection error.');
      }
    } else {
      try {
        const res = await processVehicleExit({
          vehicleNumber,
          paymentMode: 'Cash'
        });
        setCheckoutModal(null);
        fetchData();
        setReceiptData({
           type: 'EXIT',
           transactionId: res.data.id || `TXN-CSH-${Date.now()}`,
           vehicleNumber: res.data.vehicle,
           slotNumber: res.data.slot,
           entryTime: checkoutModal.entryTime,
           fee: res.data.fee
        });
      } catch (err) {
        alert(err.response?.data?.message || 'Error handling checkout');
      }
    }
  }

  return (
    <div className="space-y-6 pb-24 max-w-7xl mx-auto px-4">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 py-4">
        <div>
           <h1 className="text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
              Parking Management
              <Badge variant="success" className="text-[10px] py-0.5 font-bold uppercase tracking-wider">Live</Badge>
           </h1>
           <p className="text-slate-500 text-xs font-medium">View and manage vehicle entries and exits here.</p>
        </div>
        
        <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl w-fit">
           <button onClick={() => setViewMode('grid')} className={twMerge("flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-all", viewMode === 'grid' ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-700")}>
             <LayoutGrid size={14} /> Grid View
           </button>
           <button onClick={() => setViewMode('table')} className={twMerge("flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-all", viewMode === 'table' ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-700")}>
             <List size={14} /> List View
           </button>
        </div>
      </div>

      <div className="sticky top-4 z-40">
          <Card className="border-none shadow-xl ring-1 ring-slate-200/60 bg-white/95 backdrop-blur-md rounded-2xl p-3">
            <div className="flex flex-col lg:flex-row items-center gap-3">
               <div className="flex items-center gap-1 p-1 bg-slate-50 rounded-xl overflow-x-auto no-scrollbar w-full lg:w-auto border border-slate-100">
                  {zones.map(z => (
                    <button
                      key={z}
                      onClick={() => { setActiveZone(z); setCurrentPage(1); }}
                      className={twMerge(
                        "px-4 py-2 rounded-lg text-xs font-bold transition-all whitespace-nowrap",
                        activeZone === z ? "bg-white text-slate-900 shadow-sm border border-slate-100" : "text-slate-400 hover:text-slate-600"
                      )}
                    >
                      {z === 'all' ? 'All Areas' : z}
                    </button>
                  ))}
               </div>

               <div className="relative flex-1 group w-full">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                  <input 
                    type="text" 
                    placeholder="Search vehicle number..." 
                    value={searchQuery}
                    onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }}
                    className="w-full bg-slate-50 border border-slate-100 rounded-xl pl-10 pr-4 py-2.5 text-xs font-bold focus:ring-2 focus:ring-slate-200 transition-all outline-none"
                  />
               </div>

               <div className="flex items-center gap-2 w-full lg:w-auto">
                  <select value={filterType} onChange={(e) => { setFilterType(e.target.value); setCurrentPage(1); }} className="flex-1 lg:w-32 bg-slate-50 border border-slate-100 rounded-xl px-3 py-2.5 text-xs font-bold text-slate-600 outline-none cursor-pointer">
                    <option value="all">Any Type</option>
                    <option value="4W">4 Wheeler</option>
                    <option value="2W">2 Wheeler</option>
                  </select>
               </div>
            </div>
          </Card>
      </div>

      <AnimatePresence mode="wait">
        {viewMode === 'grid' ? (
          <motion.div 
            key="grid"
            className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-4"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }}
          >
            {paginatedSlots.map((slot) => (
              <motion.div
                key={slot.id}
                whileHover={{ y: -4 }}
                onClick={() => handleSlotClick(slot)}
                className={twMerge(
                  "relative cursor-pointer group rounded-2xl p-4 border transition-all duration-200 min-h-[130px] flex flex-col justify-between",
                  slot.status === 'occupied' 
                    ? "bg-red-600 border-red-500 text-white shadow-2xl shadow-red-200/60 scale-[1.02] z-10" 
                    : "bg-white border-slate-200/60 text-slate-600 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:border-indigo-500/50 hover:shadow-xl hover:shadow-indigo-50/50 transition-all duration-300"
                )}
              >
                 <div className="flex justify-between items-start">
                    <div className={twMerge(
                      "w-9 h-9 rounded-xl flex items-center justify-center transition-colors shadow-sm",
                      slot.status === 'occupied' ? "bg-white/20 text-white" : "bg-slate-50 text-slate-600 border border-slate-200"
                    )}>
                       {slot.type === '4W' ? <Car size={18} /> : <Bike size={18} />}
                    </div>
                    <span className={twMerge("text-[10px] font-bold tracking-wider", slot.status === 'occupied' ? "text-white/40" : "text-slate-400")}>
                      #{slot.id}
                    </span>
                 </div>

                 <div className="mt-3">
                    {slot.status === 'occupied' ? (
                      <div>
                         <h4 className="text-xs font-black truncate uppercase tracking-tighter">{slot.vehicleNumber}</h4>
                         <div className="flex items-center gap-1 text-[9px] text-white/50 font-bold mt-1">
                            <Clock size={10} strokeWidth={2.5} /> {new Date(slot.entryTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                         </div>
                      </div>
                    ) : (
                      <div>
                         <p className="text-[9px] font-bold text-slate-400 uppercase tracking-tight">{slot.section}</p>
                         <p className="text-[10px] font-black text-indigo-600 uppercase">Available</p>
                      </div>
                    )}
                 </div>
              </motion.div>
            ))}
          </motion.div>
        ) : (
          <motion.div key="table" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-white rounded-2xl overflow-hidden shadow-sm border border-slate-100">
             <Table 
                headers={['ID', 'Area', 'Type', 'Status', 'Vehicle Number', 'Action']}
                rows={paginatedSlots.map(s => [
                  <span className="font-bold text-slate-900">#{s.id}</span>,
                  <span className="text-xs font-medium text-slate-500">{s.section}</span>,
                  <span className="text-xs font-medium text-slate-500 flex items-center gap-2">{s.type === '4W' ? <Car size={14} /> : <Bike size={14} />} {s.type}</span>,
                  <Badge variant={s.status === 'occupied' ? 'danger' : 'success'} className="text-[10px] px-2">{s.status}</Badge>,
                  <span className="font-mono text-xs font-bold text-slate-900">{s.vehicleNumber || '-'}</span>,
                  <Button variant="secondary" onClick={() => handleSlotClick(s)} size="sm" className="text-[10px] font-bold">Manage</Button>
                ])}
             />
          </motion.div>
        )}
      </AnimatePresence>

      {totalPages > 1 && (
        <div className="flex items-center justify-between py-6">
           <p className="text-xs font-medium text-slate-500">Page {currentPage} of {totalPages}</p>
           <div className="flex gap-2">
              <Button variant="secondary" onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))} disabled={currentPage === 1} size="sm"><ChevronLeft size={16} /></Button>
              <Button variant="secondary" onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))} disabled={currentPage === totalPages} size="sm"><ChevronRight size={16} /></Button>
           </div>
        </div>
      )}

      <AnimatePresence>
        {entryDrawer && (
          <div className="fixed inset-0 z-[100] flex justify-end">
             <motion.div 
               initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
               onClick={() => setEntryDrawer(null)}
               className="absolute inset-0 bg-slate-900/20 backdrop-blur-sm" 
             />
             <motion.div 
               initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }}
               transition={{ type: 'spring', damping: 25, stiffness: 200 }}
               className="relative w-full max-w-sm bg-white h-full shadow-2xl flex flex-col"
              >
                <div className="p-6 border-b border-slate-100 flex items-center justify-between">
                   <h2 className="text-lg font-bold text-slate-900">Check Vehicle In</h2>
                   <button onClick={() => setEntryDrawer(null)} className="p-2 bg-slate-50 rounded-lg text-slate-400 hover:text-slate-900"><X size={18} /></button>
                </div>
                
                <div className="flex-1 overflow-y-auto p-6 space-y-6">
                   <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100 flex items-center gap-4">
                      <div className="w-10 h-10 bg-slate-900 rounded-xl flex items-center justify-center text-white">
                         {entryDrawer.type === '4W' ? <Car size={20} /> : <Bike size={20} />}
                      </div>
                      <div>
                         <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Slot #{entryDrawer.id}</p>
                         <p className="text-xs font-bold text-slate-900">{entryDrawer.section} Area</p>
                      </div>
                   </div>

                   <form onSubmit={handleEntrySubmit} className="space-y-4">
                      <Input 
                        name="vehicleNo" 
                        label="Enter Vehicle Number" 
                        placeholder="MH 12 AB 1234" 
                        autoFocus 
                        className="font-bold placeholder:text-slate-300" 
                        required 
                      />
                      <Button type="submit" className="w-full bg-slate-900 text-white rounded-xl py-3.5 font-bold text-sm">Confirm Entry</Button>
                   </form>
                </div>
             </motion.div>
          </div>
        )}
      </AnimatePresence>

      <Modal 
        isOpen={!!checkoutModal} 
        onClose={() => setCheckoutModal(null)} 
        title="Payment & Checkout"
      >
         {checkoutModal && (
            <div className="space-y-6">
               <div className="flex flex-col items-center text-center p-4 bg-slate-50 rounded-2xl border border-slate-100">
                  <ParkingCircle size={40} className="text-slate-900 mb-2" />
                  <h3 className="text-lg font-bold text-slate-900 uppercase tracking-tighter">{checkoutModal.vehicle}</h3>
                  <p className="text-xs font-medium text-slate-500">Checked in at {new Date(checkoutModal.entryTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
               </div>

               <div className="grid grid-cols-2 gap-3">
                  <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm">
                     <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Time Spent</p>
                     <p className="text-sm font-bold text-slate-900">
                        {checkoutModal.durationHours}hr {checkoutModal.durationMins}m
                     </p>
                  </div>
                  <div className="bg-indigo-50 p-4 rounded-xl border border-indigo-100">
                     <p className="text-[10px] font-bold text-indigo-400 uppercase tracking-wider mb-1">Total Amount</p>
                     <p className="text-lg font-bold text-indigo-900">
                        ₹{checkoutModal.fee}
                     </p>
                  </div>
               </div>

               <div className="space-y-3">
                  <label className="text-[11px] font-bold text-slate-600 ml-1">Choose Payment Method</label>
                  <div className="grid grid-cols-2 gap-2">
                     <button 
                       type="button"
                       onClick={() => setPaymentMethod('cash')}
                       className={twMerge(
                         "flex flex-col items-center gap-2 p-4 rounded-2xl border-2 transition-all",
                         paymentMethod === 'cash' ? "bg-slate-900 border-slate-900 text-white shadow-lg" : "bg-white border-slate-100 text-slate-500 hover:bg-slate-50"
                       )}
                     >
                        <Banknote size={20} />
                        <span className="text-[10px] font-bold uppercase tracking-wider">Cash</span>
                     </button>
                     <button 
                       type="button"
                       onClick={() => setPaymentMethod('online')}
                       className={twMerge(
                         "flex flex-col items-center gap-2 p-4 rounded-2xl border-2 transition-all",
                         paymentMethod === 'online' ? "bg-slate-900 border-slate-900 text-white shadow-lg" : "bg-white border-slate-100 text-slate-500 hover:bg-slate-50"
                       )}
                     >
                        <CreditCard size={20} />
                        <span className="text-[10px] font-bold uppercase tracking-wider">Online (UPI/Card)</span>
                     </button>
                  </div>
               </div>

               <div className="pt-4 flex gap-3">
                  <Button 
                    onClick={handleCheckoutSubmit}
                    className="flex-1 bg-slate-900 text-white rounded-xl py-4 font-bold text-sm"
                  >
                     Complete Payment & Exit
                  </Button>
               </div>
            </div>
         )}
      </Modal>

      <Modal isOpen={!!receiptData} onClose={() => setReceiptData(null)} title={receiptData?.type === 'ENTRY' ? "Entry Ticket Issued" : "Exit Receipt"}>
         {receiptData && (
             <div className="flex flex-col items-center justify-center py-4 bg-white space-y-4">
                 <div className="w-full text-center border-b border-dashed pb-4 border-slate-300">
                    <h2 className="text-xl font-black text-slate-900 tracking-tighter uppercase mb-1">ParkSmart</h2>
                    <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">{receiptData.type === 'ENTRY' ? 'Vehicle Check-In Ticket' : 'Vehicle Checkout Form'}</p>
                 </div>
                 
                 <div className="my-2 bg-white flex justify-center w-full">
                    <Barcode 
                      value={receiptData.transactionId.toString()} 
                      width={1.8} 
                      height={50} 
                      fontSize={12} 
                      background="transparent" 
                      lineColor="#0f172a"
                      margin={0}
                    />
                 </div>
                 
                 <div className="w-full grid grid-cols-2 gap-4 text-left border-t border-dashed pt-4 border-slate-300">
                    <div>
                       <p className="text-[9px] font-bold text-slate-400 tracking-wider uppercase mb-0.5">Vehicle</p>
                       <p className="font-bold text-slate-900 truncate">{receiptData.vehicleNumber}</p>
                    </div>
                    <div>
                       <p className="text-[9px] font-bold text-slate-400 tracking-wider uppercase mb-0.5">Slot Number</p>
                       <p className="font-bold text-slate-900">#{receiptData.slotNumber}</p>
                    </div>
                    <div>
                       <p className="text-[9px] font-bold text-slate-400 tracking-wider uppercase mb-0.5">Entry Time</p>
                       <p className="font-bold text-slate-900 text-xs">{new Date(receiptData.entryTime).toLocaleString()}</p>
                    </div>
                    {receiptData.type === 'EXIT' && (
                       <div>
                          <p className="text-[9px] font-bold text-slate-400 tracking-wider uppercase mb-0.5">Total Paid</p>
                          <p className="font-bold text-indigo-600 text-sm">₹{receiptData.fee}</p>
                       </div>
                    )}
                 </div>
                 
                 <div className="w-full pt-4 mt-2 print:hidden flex gap-2">
                    <Button onClick={() => window.print()} className="flex-1 bg-slate-900 text-white rounded-xl py-3.5 font-bold text-sm flex items-center justify-center gap-2">
                       <Printer size={16} /> Print Receipt
                    </Button>
                    <Button onClick={() => setReceiptData(null)} variant="secondary" className="px-6 rounded-xl font-bold text-xs">
                       Close
                    </Button>
                 </div>
             </div>
         )}
      </Modal>
    </div>
  )
}
