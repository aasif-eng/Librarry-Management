import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';
import dotenv from 'dotenv';

import { protect, requireRole } from './middleware/auth.js';
import { query } from './config/db.js';
import authRoutes from './routes/auth.routes.js';
import studentRoutes from './routes/student.routes.js';
import seatRoutes from './routes/seat.routes.js';
import admissionRoutes from './routes/admission.routes.js';
import attendanceRoutes from './routes/attendance.routes.js';
import leaveRoutes from './routes/leave.routes.js';
import paymentRoutes from './routes/payment.routes.js';
import bookRoutes from './routes/book.routes.js';
import noticeRoutes from './routes/notice.routes.js';
import adminRoutes from './routes/admin.routes.js';
import dashboardRoutes from './routes/dashboard.routes.js';

dotenv.config();

const app = express();
app.use(helmet());
app.use(cors({ origin: process.env.FRONTEND_URL || 'http://localhost:3000', credentials: true }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(morgan('dev'));
app.use(cookieParser());

// API routes
app.use('/api/auth', authRoutes);
app.use('/api/students', studentRoutes);
app.use('/api/seats', seatRoutes);
app.use('/api/admissions', admissionRoutes);
app.use('/api/attendance', attendanceRoutes);
app.use('/api/leave', leaveRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/books', bookRoutes);
app.use('/api/notices', noticeRoutes);
app.use('/api/admins', adminRoutes);
app.use('/api/dashboard', dashboardRoutes);

app.get('/api/config', protect, async (req, res) => {
  try {
    const rows = await query('SELECT * FROM library_config LIMIT 1');
    return res.json({ success: true, data: rows[0] || null });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
});

app.put('/api/config', protect, requireRole('super_admin', 'admin'), async (req, res) => {
  try {
    const { library_name, total_seats, open_time, close_time, monthly_fee, address, contact } = req.body;
    const rows = await query('SELECT id FROM library_config LIMIT 1');
    if (rows.length) {
      await query('UPDATE library_config SET library_name = ?, total_seats = ?, open_time = ?, close_time = ?, monthly_fee = ?, address = ?, contact = ? WHERE id = ?', [library_name, total_seats, open_time, close_time, monthly_fee, address, contact, rows[0].id]);
    } else {
      await query('INSERT INTO library_config (library_name, total_seats, open_time, close_time, monthly_fee, address, contact) VALUES (?, ?, ?, ?, ?, ?, ?)', [library_name, total_seats, open_time, close_time, monthly_fee, address, contact]);
    }
    const updated = await query('SELECT * FROM library_config LIMIT 1');
    return res.json({ success: true, data: updated[0] || null });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Health check
app.get('/api/health', (req, res) => res.json({ success: true, data: { status: 'ok' } }));

// 404 handler
app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Route not found' });
});

// Global error handler
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ success: false, message: 'Server error' });
});

export default app;
