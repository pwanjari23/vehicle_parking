import express from 'express';
import { getAllSlots } from '../controllers/slotController.js';

const router = express.Router();

router.get('/slots', getAllSlots);

export default router;