import express from 'express';
import { listBooks, createBook, listIssues, overdueBooks, issueBook, returnBook } from '../controllers/book.controller.js';
import { protect, requireRole } from '../middleware/auth.js';

const router = express.Router();

router.get('/', protect, listBooks);
router.post('/', protect, requireRole('super_admin','admin'), createBook);
router.get('/issues', protect, listIssues);
router.get('/overdue', protect, overdueBooks);
router.post('/issue', protect, requireRole('super_admin','admin','receptionist'), issueBook);
router.put('/return/:issue_id', protect, requireRole('super_admin','admin','receptionist'), returnBook);

export default router;
