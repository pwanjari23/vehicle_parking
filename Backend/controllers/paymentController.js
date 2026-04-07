import axios from "axios";
import { Transaction, Slot, Vehicle } from "../models/index.js";
import sequelize from "../config/db.js";
import dotenv from "dotenv";

dotenv.config();


export const createOrder = async (req, res) => {
  console.log("Initiating Create Order. Payload:", req.body);
  try {
    const identifier = req.body.vehicleNumber || req.body.appointmentId || req.body.id;
    const amount = req.body.amount || req.body.orderAmount;
    const email = req.body.email || "customer@parkingsystem.com";
    
    const rawPhone = req.body.phone || req.body.customer_phone || "9999999999";
    const phone = rawPhone.replace(/\D/g, "").slice(-10);

    let transaction = null;
    if (identifier && !isNaN(identifier)) {
       transaction = await Transaction.findByPk(identifier, { include: [Vehicle] });
    } 
    
    if (!transaction && identifier) {
       const vehicle = await Vehicle.findOne({ where: { vehicleNumber: identifier } });
       if (vehicle) {
         transaction = await Transaction.findOne({ 
           where: { VehicleId: vehicle.id, exitTime: null },
           include: [Vehicle]
         });
       }
    }

    if (!transaction && phone) {
       console.warn("Falling back to most recent active session for identifier:", identifier);
       transaction = await Transaction.findOne({
          where: { exitTime: null },
          order: [['createdAt', 'DESC']],
          include: [Vehicle]
       });
    }

    if (!transaction) {
      return res.status(404).json({ message: "No active parking session found for this vehicle." });
    }

    if (transaction.paymentStatus === "paid" || transaction.exitTime) {
      return res.status(400).json({ message: "This session has already been finalized/paid." });
    }

    const orderId = "order_" + Date.now();

    // Call Cashfree with Sanitized Data
    const response = await axios.post(
      "https://sandbox.cashfree.com/pg/orders",
      {
        order_id: orderId,
        order_amount: Number(amount).toFixed(2),
        order_currency: "INR",
        customer_details: {
          customer_id: "cust_" + transaction.id,
          customer_email: email,
          customer_phone: phone,
        },
        order_meta: {
          return_url: "http://localhost:5173/payment-success?order_id={order_id}",
        },
      },
      {
        headers: {
          "Content-Type": "application/json",
          "x-client-id": process.env.CASHFREE_APP_ID,
          "x-client-secret": process.env.CASHFREE_SECRET_KEY,
          "x-api-version": "2022-09-01",
        },
      },
    );

    transaction.cashfreeOrderId = orderId;
    transaction.fee = Number(amount);
    transaction.paymentStatus = "pending";
    transaction.paymentMode = "Online";
    await transaction.save();

    res.status(200).json({
      orderId: orderId,
      paymentSessionId: response.data.payment_session_id,
    });
  } catch (error) {
    console.error("Cashfree Create Order Error:", error.response?.data || error.message);
    res.status(500).json({
      error: error.response?.data || error.message,
    });
  }
};

export const verifyPayment = async (req, res) => {
  const t = await sequelize.transaction();
  try {
    const { orderId } = req.body;

    if (!orderId) {
      await t.rollback();
      return res.status(400).json({ message: "Order ID is required" });
    }

    const response = await axios.get(
      `https://sandbox.cashfree.com/pg/orders/${orderId}`,
      {
        headers: {
          "x-client-id": process.env.CASHFREE_APP_ID,
          "x-client-secret": process.env.CASHFREE_SECRET_KEY,
          "x-api-version": "2022-09-01",
        },
      },
    );

    const orderStatus = response.data.order_status;
    console.log(`Payment Status for ${orderId}: ${orderStatus}`);

    const transaction = await Transaction.findOne({ 
      where: { cashfreeOrderId: orderId },
      include: [Slot, Vehicle],
      transaction: t
    });

    if (!transaction) {
      await t.rollback();
      return res.status(404).json({ message: "Internal payment record not found." });
    }

    if (transaction.paymentStatus === "paid" && transaction.exitTime) {
      const diffMs = new Date(transaction.exitTime) - new Date(transaction.entryTime);
      const totalMins = Math.floor(diffMs / 60000);
      const durationHours = Math.floor(totalMins / 60);
      const durationMins = totalMins % 60;

      await t.commit();
      return res.json({ 
        message: "Payment already verified.",
        data: {
          id: transaction.id,
          vehicle: transaction.Vehicle?.vehicleNumber,
          fee: transaction.fee,
          exitTime: transaction.exitTime,
          durationHours,
          durationMins
        }
      });
    }

    if (orderStatus === "PAID") {
     
      const exitTime = new Date();
      const entryTime = new Date(transaction.entryTime);
      const diffMs = exitTime - entryTime;
      
      
      const totalMins = Math.floor(diffMs / 60000);
      const durationHours = Math.floor(totalMins / 60);
      const durationMins = totalMins % 60;

      transaction.paymentStatus = "paid";
      transaction.exitTime = exitTime;
      await transaction.save({ transaction: t });

      if (transaction.Slot) {
        transaction.Slot.status = "available";
        await transaction.Slot.save({ transaction: t });
      }

      await t.commit();
      return res.json({
        message: "Payment successfully verified. Vehicle checked out.",
        data: {
          id: transaction.id,
          vehicle: transaction.Vehicle?.vehicleNumber,
          slot: transaction.Slot?.slotNumber,
          fee: transaction.fee,
          exitTime: transaction.exitTime,
          durationHours,
          durationMins
        }
      });
    } else {
    
      if (["CANCELLED", "EXPIRED", "FAILED"].includes(orderStatus)) {
        transaction.paymentStatus = "failed";
        await transaction.save({ transaction: t });
      }
      
      await t.commit();
      return res.status(400).json({
        message: `Payment not completed. Current gateway status: ${orderStatus}`,
        status: orderStatus
      });
    }
  } catch (error) {
    if (t) await t.rollback();
    console.error("Cashfree Verification Error:", error.response?.data || error.message);
    res.status(500).json({
      error: error.response?.data || error.message,
    });
  }
};
