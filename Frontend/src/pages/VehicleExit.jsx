import { useState, useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useParking } from '../context/ParkingContext'
import { Card, CardContent } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'
import {
  LogOut, Receipt, CheckCircle2, Printer, CreditCard,
  Wallet, Smartphone, History, ArrowRight, Loader2, AlertCircle,
  Clock, MapPin, Car
} from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { Badge } from '../components/ui/Badge'
import { twMerge } from 'tailwind-merge'
import { createPaymentOrder, verifyPaymentOrder, processVehicleExit, getCheckoutQuote } from '../utils/api'
import { load } from '@cashfreepayments/cashfree-js'

function formatDuration(ms) {
  if (!ms) return '0m'
  const totalMins = Math.floor(ms / 60000)
  const h = Math.floor(totalMins / 60)
  const m = totalMins % 60
  return h > 0 ? `${h}h ${m}m` : `${m}m`
}

function formatTime(iso) {
  if (!iso) return '--'
  return new Date(iso).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true })
}

export default function VehicleExit() {
  const { transactions, refreshData } = useParking()
  const location = useLocation()
  const navigate = useNavigate()

  const [vehicleNo, setVehicleNo] = useState('')
  const [bill, setBill] = useState(null)         
  const [previewFee, setPreviewFee] = useState(null) 
  const [paymentMode, setPaymentMode] = useState('Cash')
  const [loading, setLoading] = useState(false)
  const [paymentLoading, setPaymentLoading] = useState(false)
  const [error, setError] = useState(null)

  const [cashfree, setCashfree] = useState(null);

  useEffect(() => {
    const init = async () => {
      const cf = await load({ mode: 'sandbox' }) 
      setCashfree(cf);
    };
    init();
  }, []);

  const activeSessions = transactions.filter(t => t.status === 'active')
  const recentExits = transactions.filter(t => t.status === 'completed').slice(0, 5)

  useEffect(() => {
    if (location.state?.vehicleNo) {
      setVehicleNo(location.state.vehicleNo.toUpperCase())
    }
  }, [location])

  const computePreview = async (vNo) => {
    try {
      const quoteRes = await getCheckoutQuote(vNo);
      return quoteRes.data;
    } catch (err) {
      return null;
    }
  }

  const handleVehicleSelect = async (vNo) => {
    setVehicleNo(vNo)
    setError(null)
    setBill(null)
    const preview = await computePreview(vNo)
    setPreviewFee(preview)
  }

  const handleCalculate = async (e) => {
    e.preventDefault()
    setError(null)
    setBill(null)
    const preview = await computePreview(vehicleNo.trim().toUpperCase())
    if (!preview) {
      setError('No active parking session found for this vehicle.')
      return
    }
    setPreviewFee(preview)
  }

  const handleCashCheckout = async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await processVehicleExit({
        vehicleNumber: vehicleNo.trim().toUpperCase(),
        paymentMode: 'Cash',
      })
      if (refreshData) await refreshData()
      setBill(res.data)
      setPreviewFee(null)
    } catch (err) {
      setError(err?.response?.data?.message || 'Exit failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleOnlinePayment = async () => {
    setPaymentLoading(true)
    setError(null)
    setBill(null)
    
    try {
      const orderRes = await createPaymentOrder({
        vehicleNumber: vehicleNo.trim().toUpperCase(),
        amount: previewFee.fee,
      })

      const { paymentSessionId, orderId } = orderRes; 

      const result = await cashfree.checkout({
        paymentSessionId,
        redirectTarget: "_modal",
      });

      setPaymentLoading(false);

      if (result?.error) {
        setError(`Payment cancelled: ${result.error.message || ''}`);
        return;
      }

      if (result?.paymentDetails?.paymentMessage === "Payment finished. Check status.") {
        setLoading(true);
        try {
          const verifyRes = await verifyPaymentOrder(orderId);
          
          if (verifyRes.data) {
             if (refreshData) await refreshData()
             setBill(verifyRes.data)
             setPreviewFee(null)
          } else {
             setError(`Payment success but checkout could not be finalized: ${verifyRes.message}`);
          }
        } catch (verifyErr) {
          setError(verifyErr?.response?.data?.message || 'Verification failed. Please contact support.');
        } finally {
          setLoading(false);
        }
      }
    } catch (err) {
      setPaymentLoading(false);
      setError(err?.response?.data?.message || 'Could not initiate payment.');
    }
  }

  const handlePrint = () => {
    const el = document.getElementById('printable-bill')
    if (!el) return
    const orig = document.body.innerHTML
    document.body.innerHTML = el.innerHTML
    window.print()
    document.body.innerHTML = orig
    window.location.reload()
  }

  const resetTerminal = () => {
    setBill(null)
    setPreviewFee(null)
    setVehicleNo('')
    setError(null)
    setPaymentMode('Cash')
  }

  return (
    <div className="max-w-6xl mx-auto space-y-8 pb-32">
      <div className="flex items-center justify-between">
        <motion.div initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">Checkout Terminal</h1>
          <p className="text-slate-500 mt-0.5 text-sm font-medium">Finalize payments and release parking assets.</p>
        </motion.div>
        <Badge variant="outline" className="px-4 py-1.5 border-slate-200 text-slate-600 bg-white">
          <History size={14} className="mr-2 text-slate-400" /> Terminal ID: #POS-092
        </Badge>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-4 space-y-8">
          <Card className="border border-slate-100 shadow-sm overflow-hidden">
            <CardContent className="pt-6 space-y-6">
              <form onSubmit={handleCalculate} className="space-y-4">
                <Input
                  label="Identify Vehicle"
                  placeholder="Enter Plate Number..."
                  autoFocus
                  value={vehicleNo}
                  onChange={(e) => {
                    setVehicleNo(e.target.value.toUpperCase())
                    setPreviewFee(null)
                    setBill(null)
                    setError(null)
                  }}
                  required
                  className="text-lg font-black tracking-widest bg-slate-50/50 border-slate-200"
                />
                <Button
                  type="submit"
                  className="w-full py-6 bg-slate-900 hover:bg-black shadow-xl shadow-slate-200 flex items-center justify-center gap-3 font-black uppercase tracking-widest text-xs"
                  disabled={loading || paymentLoading}
                >
                  <LogOut size={18} />
                  Calculate Bill
                </Button>
              </form>

              {error && (
                <div className="p-4 bg-rose-50 border border-rose-100 rounded-xl flex items-start gap-3 text-rose-600 text-xs font-bold">
                  <AlertCircle size={16} className="mt-0.5 shrink-0" />
                  {error}
                </div>
              )}

              <div className="pt-4 border-t border-slate-50">
                <div className="flex items-center justify-between mb-4">
                  <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Active Fleet</h4>
                  <span className="text-[10px] font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-full">
                    {activeSessions.length} Parked
                  </span>
                </div>
                <div className="grid grid-cols-1 gap-2 max-h-80 overflow-y-auto pr-1">
                  {activeSessions.length === 0 && (
                    <p className="text-xs text-slate-300 text-center py-6 font-medium">No active vehicles</p>
                  )}
                  {activeSessions.map(t => (
                    <button
                      key={t.id}
                      onClick={() => handleVehicleSelect(t.vehicleNo)}
                      className={twMerge(
                        "w-full flex items-center justify-between p-3 rounded-xl border transition-all text-left group",
                        vehicleNo === t.vehicleNo
                          ? "border-indigo-600 bg-indigo-600 text-white shadow-lg shadow-indigo-100"
                          : "border-slate-50 hover:border-slate-200 bg-white"
                      )}
                    >
                      <div>
                        <p className={twMerge("font-black text-sm", vehicleNo === t.vehicleNo ? "text-white" : "text-slate-900")}>
                          {t.vehicleNo}
                        </p>
                        <p className={twMerge("text-[10px] uppercase font-bold", vehicleNo === t.vehicleNo ? "text-indigo-100" : "text-slate-400")}>
                          {t.type} • {t.section}
                        </p>
                      </div>
                      <ArrowRight size={14} className={twMerge("transition-transform group-hover:translate-x-1", vehicleNo === t.vehicleNo ? "text-white" : "text-slate-300")} />
                    </button>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-8">
          <AnimatePresence mode="wait">

            {!previewFee && !bill && (
              <motion.div
                key="idle"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="h-full min-h-[600px] border-2 border-dashed border-slate-100 rounded-[2.5rem] flex flex-col items-center justify-center p-8 text-center bg-slate-50/30"
              >
                <div className="w-20 h-20 bg-white shadow-xl border border-slate-100 rounded-3xl flex items-center justify-center text-slate-200 mb-8 animate-pulse">
                  <Receipt size={40} />
                </div>
                <h3 className="font-extrabold text-slate-400 uppercase tracking-[0.3em] text-sm">Terminal Idle</h3>
                <p className="text-xs text-slate-300 max-w-[280px] mt-4 leading-relaxed font-medium lowercase">
                  Select a vehicle from the active fleet or enter a plate number to generate the settlement statement.
                </p>
              </motion.div>
            )}

            {previewFee && !bill && (
              <motion.div
                key="preview"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="grid grid-cols-1 md:grid-cols-2 gap-8"
              >
                <Card className="border border-slate-100 shadow-2xl overflow-hidden bg-white ring-1 ring-slate-900/5">
                  <div className="bg-slate-900 p-8 text-white relative h-32 flex flex-col justify-end">
                    <div className="absolute top-8 right-8">
                       <Receipt size={24} className="text-white/30" />
                    </div>
                    <p className="text-amber-400 font-black uppercase tracking-[0.2em] text-[10px] mb-1">Settlement Quote</p>
                    <h3 className="text-3xl font-black tracking-tight">{vehicleNo}</h3>
                  </div>

                  <CardContent className="p-8 space-y-6">
                    <div className="grid grid-cols-2 gap-4 border-b border-slate-100 pb-6">
                      <div className="flex items-center gap-2">
                        <Clock size={14} className="text-slate-400" />
                        <div>
                          <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-0.5">Duration</p>
                          <p className="text-xs font-extrabold text-slate-800">{previewFee.durationHours}hr {previewFee.durationMins}m</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <MapPin size={14} className="text-slate-400" />
                        <div>
                          <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-0.5">Section</p>
                          <p className="text-xs font-extrabold text-slate-800">{previewFee.section}</p>
                        </div>
                      </div>
                    </div>

                    <div className="pt-4 flex flex-col items-center">
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] mb-2">Estimated Total</p>
                      <h2 className="text-5xl font-black text-slate-900 tracking-tighter">
                        <span className="text-2xl mr-1 text-slate-400 font-bold">₹</span>{previewFee.fee}
                      </h2>
                    </div>
                  </CardContent>
                </Card>

                <div className="space-y-6">
                  <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Payment Strategy</h4>
                  <div className="grid grid-cols-1 gap-3">
                    {[
                      { id: 'Cash', icon: Wallet, label: 'Standard Cash' },
                      { id: 'Online', icon: CreditCard, label: 'Secure Digital Gate' },
                    ].map((m) => (
                      <button
                        key={m.id}
                        onClick={() => setPaymentMode(m.id)}
                        className={twMerge(
                          "flex items-center gap-4 p-5 rounded-2xl border-2 transition-all text-left",
                          paymentMode === m.id ? "border-indigo-500 bg-indigo-50/20" : "border-slate-100"
                        )}
                      >
                        <m.icon size={20} className={paymentMode === m.id ? "text-indigo-600" : "text-slate-400"} />
                        <div>
                           <p className="font-black text-sm text-slate-900">{m.label}</p>
                        </div>
                        {paymentMode === m.id && <CheckCircle2 size={20} className="ml-auto text-indigo-600" />}
                      </button>
                    ))}
                  </div>

                  <Button
                    onClick={paymentMode === 'Cash' ? handleCashCheckout : handleOnlinePayment}
                    className="w-full py-6 font-black uppercase tracking-widest text-xs shadow-xl"
                    disabled={loading || paymentLoading}
                  >
                    {loading || paymentLoading ? <Loader2 size={18} className="animate-spin" /> : "Initiate Checkout"}
                  </Button>
                </div>
              </motion.div>
            )}

            {bill && (
               <motion.div
                 key="bill"
                 initial={{ opacity: 0, y: 20 }}
                 animate={{ opacity: 1, y: 0 }}
                 exit={{ opacity: 0 }}
                 className="flex flex-col items-center justify-center space-y-8"
               >
                 <div id="printable-bill" className="w-full max-w-sm">
                   <Card className="border border-slate-100 shadow-2xl overflow-hidden bg-white text-center p-8">
                     <CheckCircle2 size={40} className="text-emerald-500 mx-auto mb-4" />
                     <h3 className="text-xl font-black text-slate-900 mb-1">Payment Successful</h3>
                     <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mb-8">Receipt #{bill.id || 'POS-001'}</p>

                     <div className="space-y-4 border-y border-slate-50 py-6 mb-6">
                        <div className="flex justify-between">
                           <span className="text-xs font-bold text-slate-400">VEHICLE</span>
                           <span className="text-xs font-black text-slate-900">{bill.vehicle}</span>
                        </div>
                        <div className="flex justify-between">
                           <span className="text-xs font-bold text-slate-400">DURATION</span>
                           <span className="text-xs font-black text-slate-900 text-right">{bill.durationHours}hr {bill.durationMins}m</span>
                        </div>
                        <div className="flex justify-between pt-2">
                           <span className="text-sm font-black text-slate-900 uppercase">Grand Total</span>
                           <span className="text-sm font-black text-indigo-600">₹{bill.fee}</span>
                        </div>
                     </div>

                     <div className="flex flex-col gap-2">
                        <Button onClick={handlePrint} className="w-full text-[10px] font-black uppercase tracking-widest">
                           <Printer size={16} className="mr-2" /> Print Receipt
                        </Button>
                        <Button variant="ghost" onClick={resetTerminal} className="text-[10px] font-black uppercase tracking-widest">
                           New Entry
                        </Button>
                     </div>
                   </Card>
                 </div>
               </motion.div>
            )}

          </AnimatePresence>
        </div>
      </div>
    </div>
  )
}
