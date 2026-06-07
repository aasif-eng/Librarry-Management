import express from 'express';
import { listPayments, createPayment, overduePayments, paymentReceipt } from '../controllers/payment.controller.js';
import { protect, requireRole } from '../middleware/auth.js';

const router = express.Router();

router.get('/', protect, listPayments);
router.post('/', protect, requireRole('super_admin','admin'), createPayment);
router.get('/overdue', protect, overduePayments);
router.get('/receipt/:id', protect, paymentReceipt);

export default router;
