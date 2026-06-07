import express from 'express';
import { listLeaves, createLeave, approveLeave, rejectLeave } from '../controllers/leave.controller.js';
import { protect, requireRole } from '../middleware/auth.js';

const router = express.Router();

router.get('/', protect, listLeaves);
router.post('/', protect, createLeave);
router.put('/:id/approve', protect, requireRole('super_admin','admin'), approveLeave);
router.put('/:id/reject', protect, requireRole('super_admin','admin'), rejectLeave);

export default router;
