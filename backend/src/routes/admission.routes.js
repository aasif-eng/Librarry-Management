import express from 'express';
import { listAdmissions, createAdmission, updateAdmission, cancelAdmission, renewAdmission } from '../controllers/admission.controller.js';
import { protect, requireRole } from '../middleware/auth.js';

const router = express.Router();

router.get('/', protect, listAdmissions);
router.post('/', protect, requireRole('super_admin','admin','receptionist'), createAdmission);
router.put('/:id', protect, requireRole('super_admin','admin'), updateAdmission);
router.put('/:id/cancel', protect, requireRole('super_admin','admin'), cancelAdmission);
router.put('/:id/renew', protect, requireRole('super_admin','admin'), renewAdmission);

export default router;
