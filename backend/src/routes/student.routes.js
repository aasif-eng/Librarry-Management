import express from 'express';
import { listStudents, createStudent, getStudent, updateStudent, deleteStudent } from '../controllers/student.controller.js';
import { protect, requireRole } from '../middleware/auth.js';

const router = express.Router();

router.get('/', protect, listStudents);
router.post('/', protect, requireRole('super_admin','admin'), createStudent);
router.get('/:id', protect, getStudent);
router.put('/:id', protect, requireRole('super_admin','admin'), updateStudent);
router.delete('/:id', protect, requireRole('super_admin'), deleteStudent);

export default router;
