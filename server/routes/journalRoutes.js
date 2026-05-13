import express from 'express';
import { createJournalEntry, getJournalEntries } from '../controllers/journalController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.route('/')
  .post(protect, createJournalEntry)
  .get(protect, getJournalEntries);

export default router;
