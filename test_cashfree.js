import axios from 'axios';
import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: 'c:/Users/Dell/OneDrive/Documents/sharpner/Vehicle Parking/Backend/.env' });

async function testCreateOrder() {
  const payload = {
    vehicleNumber: "MH-32-AP-6001", 
    amount: "5.00",
    email: "test@example.com",
    phone: "9123456789" 
  };

  const config = {
    headers: {
      'Content-Type': 'application/json',
      'x-client-id': process.env.CASHFREE_APP_ID,
      'x-client-secret': process.env.CASHFREE_SECRET_KEY,
      'x-api-version': '2022-09-01'
    }
  };

  try {
    console.log("Attempting to call Cashfree API...");
    const response = await axios.post(
      "https://sandbox.cashfree.com/pg/orders",
      {
        order_id: "test_" + Date.now(),
        order_amount: payload.amount,
        order_currency: "INR",
        customer_details: {
          customer_id: "cust_test",
          customer_email: payload.email,
          customer_phone: payload.phone,
        },
      },
      config
    );
    console.log("SUCCESS! order_id:", response.data.order_id);
    console.log("payment_session_id:", response.data.payment_session_id);
  } catch (error) {
    console.error("FAILURE:", error.response?.data || error.message);
  }
}

testCreateOrder();
