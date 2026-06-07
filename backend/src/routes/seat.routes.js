import express from 'express';
import { listSeats, availableSeats, createSeat, bulkCreateSeats, updateSeat, deleteSeat } from '../controllers/seat.controller.js';
import { protect, requireRole } from '../middleware/auth.js';

const router = express.Router();

router.get('/', protect, listSeats);
router.get('/available', protect, availableSeats);
router.post('/', protect, requireRole('super_admin','admin'), createSeat);
router.post('/bulk', protect, requireRole('super_admin','admin'), bulkCreateSeats);
router.put('/:id', protect, requireRole('super_admin','admin'), updateSeat);
router.delete('/:id', protect, requireRole('super_admin','admin'), deleteSeat);

export default router;
