import { query } from '../config/db.js';
import logActivity from '../utils/logger.js';

export async function listLeaves(req, res) {
  try {
    const rows = await query('SELECT lr.*, s.full_name FROM leave_requests lr JOIN students s ON s.id = lr.student_id ORDER BY lr.created_at DESC');
    return res.json({ success: true, data: rows });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
}

export async function createLeave(req, res) {
  try {
    const { student_id, from_date, to_date, reason } = req.body;
    const result = await query('INSERT INTO leave_requests (student_id, from_date, to_date, reason, status) VALUES (?, ?, ?, ?, ?)', [student_id, from_date, to_date, reason, 'pending']);
    await logActivity({ admin_id: req.admin?.id || null, action: 'create', entity: 'leave_requests', entity_id: result.insertId, details: { student_id, from_date, to_date }, ip_address: req.ip });
    const created = await query('SELECT * FROM leave_requests WHERE id = ?', [result.insertId]);
    return res.json({ success: true, data: created[0] });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
}

export async function approveLeave(req, res) {
  try {
    const id = req.params.id;
    await query('UPDATE leave_requests SET status = ?, reviewed_by = ?, reviewed_at = ? WHERE id = ?', ['approved', req.admin?.id || null, new Date(), id]);
    const leave = await query('SELECT * FROM leave_requests WHERE id = ?', [id]);
    const lr = leave[0];
    // mark attendance as 'leave' for those dates
    const from = new Date(lr.from_date);
    const to = new Date(lr.to_date);
    for (let d = new Date(from); d <= to; d.setDate(d.getDate() + 1)) {
      const dateStr = d.toISOString().slice(0,10);
      await query('INSERT INTO attendance (student_id, date, status) VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE status = ?', [lr.student_id, dateStr, 'leave', 'leave']);
    }
    await logActivity({ admin_id: req.admin?.id || null, action: 'approve', entity: 'leave_requests', entity_id: id, details: {}, ip_address: req.ip });
    return res.json({ success: true, data: null });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
}

export async function rejectLeave(req, res) {
  try {
    const id = req.params.id;
    await query('UPDATE leave_requests SET status = ?, reviewed_by = ?, reviewed_at = ? WHERE id = ?', ['rejected', req.admin?.id || null, new Date(), id]);
    await logActivity({ admin_id: req.admin?.id || null, action: 'reject', entity: 'leave_requests', entity_id: id, details: {}, ip_address: req.ip });
    return res.json({ success: true, data: null });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
}
