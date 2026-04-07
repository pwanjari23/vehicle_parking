import { useState, useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useParking } from '../context/ParkingContext'
import { Card, CardHeader, CardContent } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'
import { Badge } from '../components/ui/Badge'
import { Car, Bike, CheckCircle2, Info, Printer, ArrowLeft } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { twMerge } from 'tailwind-merge'

export default function VehicleEntry() {
  const { enterVehicle } = useParking()
  const location = useLocation()
  const navigate = useNavigate()
  const [formData, setFormData] = useState({ vehicleNo: '', type: '4W', slotId: null })
  const [success, setSuccess] = useState(null)

  useEffect(() => {
    if (location.state?.slotId) {
      setFormData(prev => ({ 
        ...prev, 
        slotId: location.state.slotId, 
        type: location.state.type || '4W' 
      }))
    }
  }, [location])

  const handleSubmit = (e) => {
    e.preventDefault()
    const res = enterVehicle(formData)
    if (res.success) {
      setSuccess(res.transaction)
      setFormData({ vehicleNo: '', type: '4W', slotId: null })
    } else {
      alert(res.message)
    }
  }

  const handlePrint = () => {
    const printContent = document.getElementById('printable-ticket');
    const OriginalContent = document.body.innerHTML;
    if (printContent) {
      document.body.innerHTML = printContent.innerHTML;
      window.print();
      document.body.innerHTML = OriginalContent;
      window.location.reload();
    }
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-32">
      <div className="flex items-center justify-between">
        <motion.div initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Vehicle Registration</h1>
          <p className="text-slate-500 mt-0.5 text-sm font-medium">Issue entries and assign available parking slots.</p>
        </motion.div>
        <button onClick={() => navigate('/slots')} className="flex items-center gap-2 text-[10px] font-bold text-slate-400 uppercase tracking-widest hover:text-slate-900 transition-colors">
          <ArrowLeft size={16} /> Back to Slots
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 items-start">
        {/* Entry Form */}
        <div className="lg:col-span-2">
          <Card className="border border-slate-100 shadow-sm">
            <CardContent className="pt-6">
              <form onSubmit={handleSubmit} className="space-y-6">
                {formData.slotId && (
                  <div className="bg-indigo-50/50 border border-indigo-100 rounded-xl p-4 flex items-center gap-3 mb-2">
                    <div className="w-8 h-8 bg-indigo-100 rounded-lg flex items-center justify-center text-indigo-600">
                       <Info size={18} />
                    </div>
                    <div>
                       <p className="text-xs font-bold text-indigo-900">Assigned Slot</p>
                       <p className="text-[10px] text-indigo-600 font-medium uppercase tracking-widest">#{formData.slotId} • {formData.type}</p>
                    </div>
                  </div>
                )}

                <Input 
                  label="Vehicle Number" 
                  placeholder="Plate Number..."
                  autoFocus
                  value={formData.vehicleNo}
                  onChange={(e) => setFormData({ ...formData, vehicleNo: e.target.value.toUpperCase() })}
                  required
                  className="text-lg font-bold tracking-widest"
                />

                {!formData.slotId && (
                  <div>
                    <label className="text-sm font-medium text-slate-700 ml-1 mb-2 block">Vehicle Type</label>
                    <div className="grid grid-cols-2 gap-4">
                      {[
                        { id: '4W', label: '4 Wheeler', icon: Car },
                        { id: '2W', label: '2 Wheeler', icon: Bike },
                      ].map((t) => (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => setFormData({ ...formData, type: t.id })}
                          className={twMerge(
                            'flex items-center gap-3 p-4 rounded-xl border-2 transition-all text-left',
                            formData.type === t.id 
                              ? 'border-indigo-600 bg-indigo-600 text-white' 
                              : 'border-slate-50 bg-slate-50/50 text-slate-400 hover:border-slate-200'
                          )}
                        >
                          <t.icon size={24} />
                          <span className="font-bold">{t.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <Button type="submit" className="w-full py-4 bg-indigo-600 hover:bg-indigo-700 shadow-lg shadow-indigo-100 font-bold text-sm">
                  Register Vehicle & Issue Ticket
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-3">
          <AnimatePresence mode="wait">
            {success ? (
              <motion.div
                key="success"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
              >
                <div id="printable-ticket">
                  <Card className="border border-slate-100 shadow-2xl bg-white overflow-hidden">
                    <div className="bg-slate-900 p-8 text-white flex justify-between items-start relative overflow-hidden">
                       <div className="relative z-10">
                          <p className="text-indigo-400 font-bold uppercase tracking-widest text-[10px] mb-1">Parking Token</p>
                          <h3 className="text-3xl font-black">{success.vehicleNo}</h3>
                       </div>
                       <Printer size={64} className="text-white/5 absolute -right-2 -bottom-2" />
                       <div className="text-right z-10">
                          <Badge variant="success" className="px-4 py-1 text-[10px] font-black uppercase tracking-widest">Entry Valid</Badge>
                       </div>
                    </div>
                    
                    <CardContent className="p-8 space-y-8">
                       <div className="grid grid-cols-2 gap-y-6 pb-8 border-b border-dashed border-slate-200">
                          <div>
                             <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1 text-left">Time of Entry</p>
                             <p className="text-base font-bold text-slate-800">{new Date(success.entryTime).toLocaleTimeString()}</p>
                             <p className="text-[10px] text-slate-400">{new Date(success.entryTime).toLocaleDateString()}</p>
                          </div>
                          <div>
                             <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1 text-left">Vehicle Type</p>
                             <p className="text-base font-bold text-slate-800">{success.type === '4W' ? '4-Wheeler' : '2-Wheeler'}</p>
                          </div>
                          <div>
                             <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1 text-left">Assigned Slot</p>
                             <p className="text-xl font-black text-indigo-600">#{success.slotId}</p>
                          </div>
                          <div>
                             <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1 text-left">Section / Zone</p>
                             <p className="text-sm font-bold text-slate-800">{success.section}</p>
                          </div>
                       </div>

                       <div className="flex flex-col items-center py-4">
                          <div className="w-full h-12 bg-[repeating-linear-gradient(90deg,black,black_2px,transparent_2px,transparent_4px)] opacity-10 mb-2" />
                          <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Please keep this ticket for checkout</p>
                       </div>

                       <div className="pt-4 flex flex-col gap-3 print:hidden">
                          <Button onClick={handlePrint} className="w-full py-4 bg-slate-900 hover:bg-slate-800 shadow-xl shadow-slate-100 flex items-center justify-center gap-2 font-bold group">
                             <Printer size={18} /> Print Entry Token
                          </Button>
                          <button onClick={() => setSuccess(null)} className="text-[10px] font-bold text-slate-400 uppercase tracking-widest hover:text-slate-900 transition-colors py-2">
                             Register Another Vehicle
                          </button>
                       </div>
                    </CardContent>
                  </Card>
                </div>
              </motion.div>
            ) : (
              <div className="h-full min-h-[400px] border-2 border-dashed border-slate-100 rounded-2xl flex flex-col items-center justify-center p-8 text-center bg-slate-50/30">
                 <div className="w-16 h-16 bg-white shadow-sm border border-slate-100 rounded-2xl flex items-center justify-center text-slate-200 mb-6 group-hover:scale-110 transition-transform">
                   <Printer size={32} />
                 </div>
                 <h3 className="font-bold text-slate-400 uppercase tracking-wider text-xs">Ready to Issue Ticket</h3>
                 <p className="text-xs text-slate-300 max-w-[200px] mt-2">Enter vehicle details on the left to generate the parking token.</p>
              </div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  )
}


