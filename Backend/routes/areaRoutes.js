import express from 'express';
import { getAreas, createArea, updateArea, deleteArea } from '../controllers/areaController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.route('/areas')
  .get(getAreas)
  .post(protect, createArea);

router.route('/areas/:name')
  .put(protect, updateArea)
  .delete(protect, deleteArea);

export default router;
