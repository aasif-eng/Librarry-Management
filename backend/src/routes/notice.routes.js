import express from 'express';
import { listNotices, createNotice, updateNotice, deleteNotice } from '../controllers/notice.controller.js';
import { protect, requireRole } from '../middleware/auth.js';

const router = express.Router();

router.get('/', listNotices);
router.post('/', protect, requireRole('super_admin','admin'), createNotice);
router.put('/:id', protect, requireRole('super_admin','admin'), updateNotice);
router.delete('/:id', protect, requireRole('super_admin','admin'), deleteNotice);

export default router;
