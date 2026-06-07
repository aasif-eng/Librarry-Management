import express from 'express';
import { listAttendance, checkIn, checkOut, bulkMarkAttendance, attendanceReport } from '../controllers/attendance.controller.js';
import { protect, requireRole } from '../middleware/auth.js';

const router = express.Router();

router.get('/', protect, listAttendance);
router.post('/checkin', protect, requireRole('super_admin','admin','receptionist'), checkIn);
router.put('/:id/checkout', protect, requireRole('super_admin','admin','receptionist'), checkOut);
router.post('/bulk', protect, requireRole('super_admin','admin'), bulkMarkAttendance);
router.get('/report/:student_id', protect, attendanceReport);

export default router;
