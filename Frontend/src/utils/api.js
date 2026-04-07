import axios from 'axios';

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
});

// Automatically attach JWT token to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// ─── Authentication ─────────────────────────────────────────────────────────

/**
 * Step 1: Send OTP to email or phone
 */
export const loginStep1 = async (contact) => {
  const { data } = await api.post('/auth/send-otp', { contact });
  return data;
};

/**
 * Step 2: Verify OTP and get login token
 */
export const loginStep2 = async (contact, otp) => {
  const { data } = await api.post('/auth/verify-otp', { contact, otp });
  return data;
};

// ─── Payment ─────────────────────────────────────────────────────────────────

/**
 * Matches reference: /payments/create-order
 */
export const createPaymentOrder = async ({ vehicleNumber, amount }) => {
  const { data } = await api.post('/payments/create-order', {
    vehicleNumber,
    amount,
  });
  return data;
};

/**
 * Matches reference: /payments/verify-payment
 */
export const verifyPaymentOrder = async (orderId) => {
  const { data } = await api.post('/payments/verify-payment', { orderId });
  return data;
};

// ─── Exit ─────────────────────────────────────────────────────────────────────

/**
 * Processes vehicle exit for Cash payments
 */
export const processVehicleExit = async ({ vehicleNumber, paymentMode }) => {
  const { data } = await api.post('/exit', {
    vehicleNumber,
    paymentMode,
  });
  return data;
};

/**
 * Fetches current transactions (for active fleet etc)
 */
export const getActiveSessions = async () => {
  const { data } = await api.get('/transactions');
  return data.filter(t => !t.exitTime);
};

/**
 * Fetches a settlement quote (Total Amount) from the backend
 */
export const getCheckoutQuote = async (vehicleNumber) => {
  const { data } = await api.get(`/checkout/quote/${vehicleNumber}`);
  return data;
};

export default api;
