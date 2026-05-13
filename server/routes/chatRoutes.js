import express from 'express';
import { getChatHistory, sendMessage, clearChatHistory } from '../controllers/chatController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.route('/')
  .get(protect, getChatHistory)
  .post(protect, sendMessage)
  .delete(protect, clearChatHistory);

export default router;
