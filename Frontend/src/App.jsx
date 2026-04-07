import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { ParkingProvider } from './context/ParkingContext'
import DashboardLayout from './components/layout/DashboardLayout'

import Dashboard from './pages/Dashboard'
import ParkingSlots from './pages/ParkingSlots'
import ManageLots from './pages/ManageLots'
import Login from './pages/Login'
import History from './pages/History'
import VehicleExit from './pages/VehicleExit'
import PaymentSuccess from './pages/PaymentSuccess'

const ProtectedRoute = ({ children }) => {
  const token = localStorage.getItem('token')
  const location = useLocation()

  if (!token) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  return children
}

function App() {
  return (
    <ParkingProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/payment-success" element={
            <ProtectedRoute>
              <PaymentSuccess />
            </ProtectedRoute>
          } />

          <Route path="/" element={
            <ProtectedRoute>
              <DashboardLayout />
            </ProtectedRoute>
          }>
            <Route index element={<Dashboard />} />
            <Route path="parking" element={<ParkingSlots />} />
            <Route path="lots" element={<ManageLots />} />
            <Route path="history" element={<History />} />
            <Route path="exit" element={<VehicleExit />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </ParkingProvider>
  )
}

export default App
