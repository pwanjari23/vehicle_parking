import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { loginStep1, loginStep2 } from '../utils/api';
import { CircleParking, Smartphone, Lock } from 'lucide-react';
import { Card, CardContent } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';

export default function Login() {
  const [contact, setContact] = useState('');
  const [otp, setOtp] = useState('');
  const [step, setStep] = useState(1);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  const handleSendOtp = async (e) => {
    e.preventDefault();
    try {
      setError(null);
      await loginStep1(contact);
      setStep(2);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to send OTP');
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    try {
      setError(null);
      const data = await loginStep2(contact, otp);
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid OTP');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-md shadow-2xl border-0 overflow-hidden">
        <div className="bg-slate-900 p-8 text-center">
          <div className="w-16 h-16 bg-white/10 rounded-2xl flex items-center justify-center text-white mx-auto mb-4 border border-white/20 shadow-xl">
            <CircleParking size={32} />
          </div>
          <h1 className="text-2xl font-black text-white tracking-tight">ParkSmart</h1>
          <p className="text-slate-400 text-xs font-bold uppercase tracking-widest mt-2">Operator Login</p>
        </div>
        
        <CardContent className="p-8">
          {error && (
            <div className="p-4 bg-rose-50 border border-rose-100 text-rose-600 text-xs font-bold rounded-xl mb-6 text-center animate-in fade-in zoom-in duration-300">
              {error}
            </div>
          )}

          {step === 1 ? (
            <form onSubmit={handleSendOtp} className="space-y-6">
              <div className="space-y-4">
                <Input
                  label="Contact Info"
                  placeholder="Enter Email or Phone"
                  value={contact}
                  onChange={(e) => setContact(e.target.value)}
                  required
                  className="font-bold border-slate-200 focus:border-indigo-500 focus:ring-indigo-500"
                />
              </div>
              <Button type="submit" className="w-full py-4 bg-indigo-600 hover:bg-indigo-700 shadow-lg shadow-indigo-200 flex items-center justify-center gap-2 font-black uppercase text-xs tracking-widest transition-all">
                <Smartphone size={16} /> Send OTP
              </Button>
            </form>
          ) : (
            <form onSubmit={handleVerifyOtp} className="space-y-6">
              <div className="space-y-4">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest text-center mb-2">OTP sent to {contact}</p>
                <Input
                  label="One Time Password"
                  placeholder="Enter 6-digit OTP"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  required
                  className="font-black tracking-[0.5em] text-center text-lg border-slate-200 focus:border-indigo-500 focus:ring-indigo-500"
                />
              </div>
              <Button type="submit" className="w-full py-4 bg-indigo-600 hover:bg-indigo-700 shadow-lg shadow-indigo-200 flex items-center justify-center gap-2 font-black uppercase text-xs tracking-widest transition-all">
                <Lock size={16} /> Verify & Login
              </Button>
              <button 
                type="button" 
                onClick={() => setStep(1)}
                className="w-full text-[10px] font-black text-slate-400 hover:text-slate-900 transition-colors uppercase tracking-widest text-center block mt-2"
              >
                Back to Contact
              </button>
            </form>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
