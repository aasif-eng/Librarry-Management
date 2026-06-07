import { query } from '../config/db.js';
import logActivity from '../utils/logger.js';

export async function listPayments(req, res) {
  try {
    const { student_id, month, status } = req.query;
    let where = 'WHERE 1=1';
    const params = [];
    if (student_id) { where += ' AND p.student_id = ?'; params.push(student_id); }
    if (month) { where += ' AND p.month_year = ?'; params.push(month); }
    if (status) { where += ' AND p.status = ?'; params.push(status); }
    const rows = await query(`SELECT p.*, s.full_name FROM payments p JOIN students s ON s.id = p.student_id ${where} ORDER BY p.created_at DESC`, params);
    return res.json({ success: true, data: rows });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
}

export async function createPayment(req, res) {
  try {
    const { student_id, admission_id = null, amount, payment_method = 'cash', reference_no = null, month_year, status = 'paid', notes = null } = req.body;
    const result = await query('INSERT INTO payments (student_id, admission_id, amount, payment_date, payment_method, reference_no, month_year, status, collected_by, notes) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)', [student_id, admission_id, amount, new Date(), payment_method, reference_no, month_year, status, req.admin?.id || null, notes]);
    await logActivity({ admin_id: req.admin?.id || null, action: 'create', entity: 'payments', entity_id: result.insertId, details: { student_id, amount, month_year }, ip_address: req.ip });
    const created = await query('SELECT p.*, s.full_name FROM payments p JOIN students s ON s.id = p.student_id WHERE p.id = ?', [result.insertId]);
    return res.json({ success: true, data: created[0] });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
}

export async function overduePayments(req, res) {
  try {
    const rows = await query('SELECT * FROM vw_overdue_fees');
    return res.json({ success: true, data: rows });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
}

export async function paymentReceipt(req, res) {
  try {
    const id = req.params.id;
    const rows = await query('SELECT p.*, s.full_name, s.student_id as student_code FROM payments p JOIN students s ON s.id = p.student_id WHERE p.id = ?', [id]);
    if (!rows.length) return res.status(404).json({ success: false, message: 'Payment not found' });
    // Return data for print-friendly receipt
    return res.json({ success: true, data: rows[0] });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
}
