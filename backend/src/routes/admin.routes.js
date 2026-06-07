import express from 'express';
import { listAdmins, createAdmin, updateAdmin, toggleActive } from '../controllers/admin.controller.js';
import { protect, requireRole } from '../middleware/auth.js';

const router = express.Router();

router.get('/', protect, requireRole('super_admin'), listAdmins);
router.post('/', protect, requireRole('super_admin'), createAdmin);
router.put('/:id', protect, requireRole('super_admin'), updateAdmin);
router.put('/:id/toggle-active', protect, requireRole('super_admin'), toggleActive);

export default router;
