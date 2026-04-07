import express from 'express';
import { vehicleExit, getCheckoutQuote } from '../controllers/exitController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/exit', protect, vehicleExit);
router.get('/checkout/quote/:vehicleNumber', protect, getCheckoutQuote);

export default router;