import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import axios from 'axios'

const ParkingContext = createContext()
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

export const useParking = () => {
  const context = useContext(ParkingContext)
  if (!context) throw new Error('useParking must be used within a ParkingProvider')
  return context
}

export const ParkingProvider = ({ children }) => {
  const [slots, setSlots] = useState([])
  const [transactions, setTransactions] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const refreshData = useCallback(async () => {
    try {
      const token = localStorage.getItem('token')
      const headers = token ? { Authorization: `Bearer ${token}` } : {}
      const slotsRes = await axios.get(`${API_URL}/slots`, { headers })
    
      const formattedSlots = slotsRes.data.map(s => ({
        ...s,
        vehicleNo: s.vehicleNumber 
      }))
      setSlots(formattedSlots)

      const transRes = await axios.get(`${API_URL}/transactions`, { headers })
      const allTrans = transRes.data.map(t => ({
        ...t,
        vehicleNo: t.vehicleNumber,
        status: t.exitTime ? 'completed' : 'active'
      }))
      setTransactions(allTrans)

      setLoading(false)
      setError(null)
    } catch (err) {
      console.error('Error syncing with backend:', err)
      setError('Could not connect to the parking server.')
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    refreshData()
    const interval = setInterval(refreshData, 30000)
    return () => clearInterval(interval)
  }, [refreshData])

  const stats = {
    totalSlots: slots.length,
    occupiedSlots: slots.filter(s => s.status === 'occupied').length,
    availableSlots: slots.filter(s => s.status === 'available').length,
    revenue: Math.round(transactions
      .filter(t => t.status === 'completed' || !!t.exitTime)
      .reduce((sum, t) => sum + (Number(t.fee) || 0), 0))
  }
  const enterVehicle = async (vehicleData) => {
    try {
      const token = localStorage.getItem('token')
      const res = await axios.post(`${API_URL}/entry`, vehicleData, {
        headers: { Authorization: `Bearer ${token}` }
      })
      await refreshData()
      return { success: true, transaction: res.data }
    } catch (err) {
      return { success: false, message: err?.response?.data?.message || 'Entry failed' }
    }
  }

  const exitVehicle = async (vehicleNo) => {
    try {
      const token = localStorage.getItem('token')
      const res = await axios.post(`${API_URL}/exit`, { vehicleNumber: vehicleNo }, {
        headers: { Authorization: `Bearer ${token}` }
      })
      await refreshData()
      return { success: true, bill: res.data }
    } catch (err) {
      return { success: false, message: err?.response?.data?.message || 'Exit failed' }
    }
  }

  return (
    <ParkingContext.Provider value={{ 
      slots, 
      transactions,
      loading,
      error,
      refreshData,
      enterVehicle, 
      exitVehicle, 
      stats 
    }}>
      {children}
    </ParkingContext.Provider>
  )
}
