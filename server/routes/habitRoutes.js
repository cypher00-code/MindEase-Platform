import express from 'express';
import { updateHabits, getHabits } from '../controllers/habitController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.route('/')
  .post(protect, updateHabits)
  .get(protect, getHabits);

export default router;
