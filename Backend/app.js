import express from "express";
import cors from "cors";
import entryRoutes from "./routes/entryRoutes.js";
import exitRoutes from "./routes/exitRoutes.js";
import dashboardRoutes from "./routes/dashboardRoutes.js";
import slotRoutes from "./routes/slotRoutes.js";
import logRoutes from "./routes/logRoutes.js";
import authRoutes from './routes/authRoutes.js';
import areaRoutes from './routes/areaRoutes.js';
import transactionRoutes from './routes/transactionRoutes.js';
import paymentRoutes from './routes/paymentRoutes.js';

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use("/api", entryRoutes);
app.use("/api", exitRoutes);
app.use("/api", dashboardRoutes);
app.use("/api", slotRoutes);
app.use("/api", logRoutes);
app.use('/api/auth', authRoutes);
app.use('/api', areaRoutes);
app.use('/api/transactions', transactionRoutes);
app.use('/api/payments', paymentRoutes);

app.get("/", (req, res) => {
  res.send("API is running 🚀");
});

export default app;
