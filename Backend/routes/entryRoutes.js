import express from 'express';
import { vehicleEntry } from '../controllers/entryController.js';

const router = express.Router();

router.post('/entry', vehicleEntry);

export default router;