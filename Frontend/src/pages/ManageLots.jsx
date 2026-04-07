import { useState, useEffect } from 'react'
import api from '../utils/api'
import { Card, CardContent } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'
import { 
  Plus, 
  Trash2, 
  Edit2, 
  Car, 
  Bike, 
  MapPin
} from 'lucide-react'
import { motion } from 'framer-motion'
import { Modal } from '../components/ui/Modal'
import { twMerge } from 'tailwind-merge'

export default function ManageLots() {
  const [areas, setAreas] = useState([])
  const [slots, setSlots] = useState([])
  const [isAddZoneOpen, setIsAddZoneOpen] = useState(false)
  const [editingZone, setEditingZone] = useState(null)

  const fetchData = async () => {
    try {
      const [areasRes, slotsRes] = await Promise.all([
        api.get('/areas'),
        api.get('/slots')
      ])
      setAreas(areasRes.data)
      setSlots(slotsRes.data)
    } catch (err) {
      console.error(err)
    }
  }

  useEffect(() => {
    fetchData()
  }, [])

  const handleAddZone = async (e) => {
    e.preventDefault()
    const formData = new FormData(e.target)
    try {
      await api.post('/areas', {
        name: formData.get('zoneName'),
        rate2W: parseInt(formData.get('rate2W')),
        rate4W: parseInt(formData.get('rate4W')),
        count2W: parseInt(formData.get('count2W')),
        count4W: parseInt(formData.get('count4W'))
      })
      setIsAddZoneOpen(false)
      fetchData()
    } catch (err) {
      alert(err.response?.data?.message || 'Error adding area')
    }
  }

  const handleUpdateZone = async (e) => {
    e.preventDefault()
    const formData = new FormData(e.target)
    try {
      await api.put(`/areas/${editingZone.name}`, {
        rate2W: parseInt(formData.get('rate2W')),
        rate4W: parseInt(formData.get('rate4W')),
        count2W: parseInt(formData.get('count2W')),
        count4W: parseInt(formData.get('count4W'))
      })
      setEditingZone(null)
      fetchData()
    } catch (err) {
      alert('Error updating area')
    }
  }

  const handleDeleteZone = async (name) => {
    if(!window.confirm('Are you sure you want to delete this parking area?')) return
    try {
      await api.delete(`/areas/${name}`)
      fetchData()
    } catch (err) {
      alert(err.response?.data?.message || 'Error deleting area')
    }
  }

  return (
    <div className="space-y-6 pb-24 max-w-7xl mx-auto px-4">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 py-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Manage Parking Areas</h1>
          <p className="text-slate-500 text-xs font-medium">Create and configure areas like levels, floors, or zones.</p>
        </div>
        <Button onClick={() => setIsAddZoneOpen(true)} size="sm" className="bg-slate-900 text-white rounded-xl px-4 py-2.5 font-bold text-xs flex items-center gap-2 shrink-0">
           <Plus size={14} /> New Area
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {areas.map((area) => {
          const areaSlots = slots.filter(s => s.section === area.name)
          const occupancy = areaSlots.length > 0 ? (areaSlots.filter(s => s.status === 'occupied').length / areaSlots.length) * 100 : 0
          const count4W = areaSlots.filter(s => s.type === '4W').length
          const count2W = areaSlots.filter(s => s.type === '2W').length
          
          return (
            <motion.div
              key={area.name}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              <Card className="group border-none shadow-sm ring-1 ring-slate-200/60 hover:ring-indigo-500/50 transition-all rounded-2xl bg-white overflow-hidden">
                <div className="p-6 space-y-6 text-left">
                   <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                         <div className="w-10 h-10 bg-slate-50 rounded-xl flex items-center justify-center text-slate-900 group-hover:bg-slate-900 group-hover:text-white transition-colors border border-slate-100">
                            <MapPin size={18} />
                         </div>
                         <div>
                            <h3 className="text-sm font-bold text-slate-900 leading-none">{area.name}</h3>
                            <p className="text-[10px] font-medium text-slate-400 mt-1 uppercase tracking-wider">{areaSlots.length} Total Slots</p>
                         </div>
                      </div>
                      <div className="flex gap-2">
                         <button onClick={() => setEditingZone(area)} className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-slate-50 rounded-lg transition-all"><Edit2 size={14} /></button>
                         <button onClick={() => handleDeleteZone(area.name)} className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-all"><Trash2 size={14} /></button>
                      </div>
                   </div>

                   <div className="grid grid-cols-1 gap-3">
                      <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-100 text-left">
                         <div className="flex items-center gap-2">
                            <Car size={16} className="text-slate-400" />
                            <span className="text-[10px] font-bold text-slate-600 uppercase">Car (4W)</span>
                         </div>
                         <div className="text-right">
                            <span className="text-xs font-bold text-slate-900 block">₹{area.rate4W}/hr</span>
                            <span className="text-[9px] font-medium text-slate-400">{count4W} Slots</span>
                         </div>
                      </div>
                      <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-100 text-left">
                         <div className="flex items-center gap-2">
                            <Bike size={16} className="text-indigo-400" />
                            <span className="text-[10px] font-bold text-slate-600 uppercase">Bike (2W)</span>
                         </div>
                         <div className="text-right">
                            <span className="text-xs font-bold text-slate-900 block">₹{area.rate2W}/hr</span>
                            <span className="text-[9px] font-medium text-slate-400">{count2W} Slots</span>
                         </div>
                      </div>
                   </div>

                   <div className="pt-2">
                       <div className="flex items-center justify-between text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-2">
                          <span>Occupancy</span>
                          <span className={occupancy > 80 ? 'text-red-600' : 'text-indigo-600'}>{Math.round(occupancy)}% Full</span>
                       </div>
                       <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden border border-slate-200/50">
                          <motion.div 
                            className={twMerge("h-full rounded-full transition-all duration-1000", occupancy > 80 ? 'bg-red-500' : 'bg-indigo-600')}
                            initial={{ width: 0 }}
                            animate={{ width: `${occupancy}%` }}
                          />
                       </div>
                   </div>
                </div>
              </Card>
            </motion.div>
          )
        })}

        {areas.length === 0 && (
          <div className="col-span-full py-16 text-center border-2 border-dashed border-slate-200 rounded-3xl bg-slate-50">
            <p className="text-sm font-black text-slate-400 uppercase tracking-widest">No Parking Areas Found!</p>
            <p className="text-xs text-slate-400 mt-2">Click 'New Area' physically deploy zones to accept vehicles.</p>
          </div>
        )}
      </div>

      <Modal isOpen={isAddZoneOpen} onClose={() => setIsAddZoneOpen(false)} title="Add New Area">
         <form onSubmit={handleAddZone} className="space-y-6">
            <Input name="zoneName" label="Area Name" placeholder="e.g. Ground Floor, Section A..." className="text-sm font-bold placeholder:text-slate-200" required />
            
            <div className="grid grid-cols-2 gap-4">
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 space-y-4">
                   <div className="flex items-center gap-2">
                      <Car size={16} className="text-slate-900" />
                      <p className="text-[10px] font-bold text-slate-600 uppercase">Car 4W Tier</p>
                   </div>
                   <div className="space-y-3">
                      <Input name="rate4W" label="Rate (₹/hr)" type="number" defaultValue={40} required />
                      <Input name="count4W" label="Number of Slots" type="number" defaultValue={20} required />
                   </div>
                </div>

                <div className="bg-indigo-50/30 p-4 rounded-xl border border-indigo-50 space-y-4 text-left">
                   <div className="flex items-center gap-2">
                      <Bike size={16} className="text-indigo-600" />
                      <p className="text-[10px] font-bold text-indigo-900 uppercase">Bike 2W Tier</p>
                   </div>
                   <div className="space-y-3">
                      <Input name="rate2W" label="Rate (₹/hr)" type="number" defaultValue={20} required />
                      <Input name="count2W" label="Number of Slots" type="number" defaultValue={20} required />
                   </div>
                </div>
            </div>

            <div className="pt-2 flex gap-2">
               <Button type="submit" className="flex-1 bg-slate-900 text-white rounded-xl py-4 font-bold text-sm">Save Area</Button>
               <Button type="button" variant="secondary" onClick={() => setIsAddZoneOpen(false)} className="px-6 py-4 rounded-xl text-xs font-bold">Cancel</Button>
            </div>
         </form>
      </Modal>

      <Modal isOpen={!!editingZone} onClose={() => setEditingZone(null)} title={editingZone ? `Edit ${editingZone.name}` : 'Edit'}>
         <form onSubmit={handleUpdateZone} className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 space-y-4 text-left">
                   <div className="flex items-center gap-2">
                      <Car size={16} className="text-slate-900" />
                      <p className="text-[10px] font-bold text-slate-600 uppercase tracking-wider">Car Setup</p>
                   </div>
                   <div className="space-y-3">
                      <Input name="rate4W" label="Rate (₹/hr)" type="number" defaultValue={editingZone?.rate4W} required />
                      <Input name="count4W" label="Total Slots" type="number" defaultValue={slots.filter(s => s.section === editingZone?.name && s.type === '4W').length} required />
                   </div>
                </div>

                <div className="bg-indigo-50/30 p-4 rounded-xl border border-indigo-50 space-y-4 text-left">
                   <div className="flex items-center gap-3">
                      <Bike size={16} className="text-indigo-600" />
                      <p className="text-[10px] font-bold text-indigo-900 uppercase tracking-widest">Bike Setup</p>
                   </div>
                   <div className="space-y-3">
                      <Input name="rate2W" label="Rate (₹/hr)" type="number" defaultValue={editingZone?.rate2W} required />
                      <Input name="count2W" label="Total Slots" type="number" defaultValue={slots.filter(s => s.section === editingZone?.name && s.type === '2W').length} required />
                   </div>
                </div>
            </div>
            <div className="pt-2 flex gap-2">
               <Button type="submit" className="flex-1 bg-slate-900 text-white rounded-xl py-4 font-bold text-sm">Apply Changes</Button>
               <Button type="button" variant="secondary" onClick={() => setEditingZone(null)} className="px-6 py-4 rounded-xl text-xs font-bold">Discard</Button>
            </div>
         </form>
      </Modal>
    </div>
  )
}
