import { useEffect, useState } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import { CheckCircle2, XCircle, Loader2, ArrowLeft } from 'lucide-react'
import { verifyPaymentOrder } from '../utils/api'
import { motion } from 'framer-motion'

export default function PaymentSuccess() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const orderId = searchParams.get('order_id')

  const [status, setStatus] = useState('verifying') 
  const [details, setDetails] = useState(null)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!orderId) {
      setStatus('failed')
      setError('No order ID found in the URL.')
      return
    }

    const verify = async () => {
      try {
        const verifyRes = await verifyPaymentOrder(orderId)

        if (verifyRes.data) {
          setDetails(verifyRes.data)
          setStatus('success')
        } else {
          setStatus('failed')
          setError('Payment verified but data is missing.')
        }
      } catch (err) {
        setStatus('failed')
        setError(err?.response?.data?.message || 'Could not verify payment.')
      }
    }

    verify()
  }, [orderId])

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center p-6">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-md bg-white rounded-3xl shadow-2xl p-10 text-center"
      >
        {status === 'verifying' && (
          <>
            <div className="w-20 h-20 bg-indigo-50 rounded-full flex items-center justify-center mx-auto mb-6">
              <Loader2 size={40} className="text-indigo-500 animate-spin" />
            </div>
            <h2 className="text-2xl font-black text-slate-900 mb-2">Verifying Payment</h2>
            <p className="text-slate-500 text-sm">Please wait while we confirm your transaction...</p>
          </>
        )}

        {status === 'success' && (
          <>
            <div className="w-20 h-20 bg-emerald-50 rounded-full flex items-center justify-center mx-auto mb-6">
              <CheckCircle2 size={40} className="text-emerald-500" />
            </div>
            <h2 className="text-2xl font-black text-slate-900 mb-2">Payment Successful!</h2>
            <p className="text-slate-500 text-sm mb-6">Your parking fee is cleared and the vehicle is checked out.</p>

            {details && (
              <div className="bg-slate-50 rounded-2xl p-6 text-left space-y-3 mb-6">
                {[
                  { label: 'Vehicle', value: details.vehicle },
                  { label: 'Slot', value: `#${details.slot}` },
                  { label: 'Fee Paid', value: `₹${details.fee}` },
                  { label: 'Exit Time', value: new Date(details.exitTime).toLocaleTimeString() },
                ].map(row => (
                  <div key={row.label} className="flex justify-between">
                    <span className="text-xs text-slate-400 font-bold uppercase tracking-wide">{row.label}</span>
                    <span className="text-xs text-slate-900 font-black">{row.value}</span>
                  </div>
                ))}
              </div>
            )}

            <button
              onClick={() => navigate('/')}
              className="w-full py-4 bg-slate-900 text-white rounded-2xl font-black uppercase tracking-widest text-xs flex items-center justify-center gap-2 hover:bg-black transition-colors"
            >
              <ArrowLeft size={16} /> Back to Dashboard
            </button>
          </>
        )}

        {status === 'failed' && (
          <>
            <div className="w-20 h-20 bg-rose-50 rounded-full flex items-center justify-center mx-auto mb-6">
              <XCircle size={40} className="text-rose-500" />
            </div>
            <h2 className="text-2xl font-black text-slate-900 mb-2">Check-out Failed</h2>
            <p className="text-slate-400 text-sm mb-6">{error || 'Something went wrong.'}</p>
            <button
              onClick={() => navigate('/exit')}
              className="w-full py-4 bg-rose-600 text-white rounded-2xl font-black uppercase tracking-widest text-xs flex items-center justify-center gap-2 hover:bg-rose-700 transition-colors"
            >
              <ArrowLeft size={16} /> Try Again
            </button>
          </>
        )}
      </motion.div>
    </div>
  )
}
