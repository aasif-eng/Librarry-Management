import { query } from '../config/db.js';
import logActivity from '../utils/logger.js';

function datesOverlap(start1, end1, start2, end2) {
  return !(new Date(end1) < new Date(start2) || new Date(end2) < new Date(start1));
}

export async function listAdmissions(req, res) {
  try {
    const { status, student_id } = req.query;
    let params = [];
    let where = 'WHERE 1=1';
    if (status) {
      where += ' AND a.status = ?';
      params.push(status);
    }
    if (student_id) {
      where += ' AND a.student_id = ?';
      params.push(student_id);
    }
    const rows = await query(`SELECT a.*, s.full_name, se.seat_number FROM admissions a JOIN students s ON s.id = a.student_id JOIN seats se ON se.id = a.seat_id ${where} ORDER BY a.created_at DESC`, params);
    return res.json({ success: true, data: rows });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
}

export async function createAdmission(req, res) {
  try {
    const { student_id, seat_id, admission_date, expiry_date, shift = 'full_day', shift_start = null, shift_end = null, monthly_fee = 0, notes = '' } = req.body;
    // Conflict check: prevent double-booking same seat for overlapping date ranges
    const conflicts = await query('SELECT * FROM admissions WHERE seat_id = ? AND status = "active" AND NOT (expiry_date < ? OR admission_date > ?)', [seat_id, admission_date, expiry_date]);
    if (conflicts && conflicts.length) return res.status(400).json({ success: false, message: 'Seat is already booked for given date range' });

    const result = await query('INSERT INTO admissions (student_id, seat_id, admission_date, expiry_date, shift, shift_start, shift_end, monthly_fee, status, notes) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)', [student_id, seat_id, admission_date, expiry_date, shift, shift_start, shift_end, monthly_fee, 'active', notes]);
    await logActivity({ admin_id: req.admin?.id || null, action: 'create', entity: 'admissions', entity_id: result.insertId, details: { student_id, seat_id }, ip_address: req.ip });
    const created = await query('SELECT a.*, s.full_name, se.seat_number FROM admissions a JOIN students s ON s.id = a.student_id JOIN seats se ON se.id = a.seat_id WHERE a.id = ?', [result.insertId]);
    return res.json({ success: true, data: created[0] });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
}

export async function updateAdmission(req, res) {
  try {
    const id = req.params.id;
    const { admission_date, expiry_date, shift, shift_start, shift_end, monthly_fee, notes, status } = req.body;
    await query('UPDATE admissions SET admission_date = ?, expiry_date = ?, shift = ?, shift_start = ?, shift_end = ?, monthly_fee = ?, notes = ?, status = ? WHERE id = ?', [admission_date, expiry_date, shift, shift_start, shift_end, monthly_fee, notes, status || 'active', id]);
    await logActivity({ admin_id: req.admin?.id || null, action: 'update', entity: 'admissions', entity_id: id, details: req.body, ip_address: req.ip });
    const updated = await query('SELECT * FROM admissions WHERE id = ?', [id]);
    return res.json({ success: true, data: updated[0] });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
}

export async function cancelAdmission(req, res) {
  try {
    const id = req.params.id;
    await query("UPDATE admissions SET status = 'cancelled' WHERE id = ?", [id]);
    await logActivity({ admin_id: req.admin?.id || null, action: 'cancel', entity: 'admissions', entity_id: id, details: {}, ip_address: req.ip });
    return res.json({ success: true, data: null });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
}

export async function renewAdmission(req, res) {
  try {
    const id = req.params.id;
    const { new_expiry_date } = req.body;
    await query('UPDATE admissions SET expiry_date = ?, status = "active" WHERE id = ?', [new_expiry_date, id]);
    await logActivity({ admin_id: req.admin?.id || null, action: 'renew', entity: 'admissions', entity_id: id, details: { new_expiry_date }, ip_address: req.ip });
    const updated = await query('SELECT * FROM admissions WHERE id = ?', [id]);
    return res.json({ success: true, data: updated[0] });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
}
