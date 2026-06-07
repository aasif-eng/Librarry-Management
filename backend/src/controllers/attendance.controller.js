import { query } from '../config/db.js';
import logActivity from '../utils/logger.js';

export async function listAttendance(req, res) {
  try {
    const { date, student_id } = req.query;
    const d = date || new Date().toISOString().slice(0, 10);
    // Return every active student for the date with their attendance (if any),
    // so the UI can show check-in buttons for students who have not been marked yet.
    const params = [d, d];
    let sql = `
      SELECT
        st.id AS student_id,
        st.full_name,
        st.student_id AS student_code,
        a.seat_id AS seat_id,
        se.seat_number,
        att.id AS attendance_id,
        att.check_in,
        att.check_out,
        att.duration_mins,
        att.status
      FROM students st
      JOIN admissions a ON a.student_id = st.id AND a.status = 'active' AND ? BETWEEN a.admission_date AND a.expiry_date
      LEFT JOIN seats se ON se.id = a.seat_id
      LEFT JOIN attendance att ON att.student_id = st.id AND att.date = ?`;
    if (student_id) {
      sql += ' AND st.id = ?';
      params.push(student_id);
    }
    sql += ' ORDER BY st.full_name';
    const rows = await query(sql, params);
    return res.json({ success: true, data: rows });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
}

export async function checkIn(req, res) {
  try {
    const { student_id, seat_id } = req.body;
    const today = new Date().toISOString().slice(0,10);
    const now = new Date();
    // try insert; if exists, update
    try {
      const result = await query('INSERT INTO attendance (student_id, seat_id, date, check_in, status) VALUES (?, ?, ?, ?, ?)', [student_id, seat_id, today, now, 'present']);
      await logActivity({ admin_id: req.admin?.id || null, action: 'checkin', entity: 'attendance', entity_id: result.insertId, details: { student_id }, ip_address: req.ip });
      const row = await query('SELECT * FROM attendance WHERE id = ?', [result.insertId]);
      return res.json({ success: true, data: row[0] });
    } catch (e) {
      // duplicate unique -> update
      await query('UPDATE attendance SET check_in = ?, status = ? WHERE student_id = ? AND date = ?', [now, 'present', student_id, today]);
      const row = await query('SELECT * FROM attendance WHERE student_id = ? AND date = ?', [student_id, today]);
      await logActivity({ admin_id: req.admin?.id || null, action: 'checkin_update', entity: 'attendance', entity_id: row[0].id, details: { student_id }, ip_address: req.ip });
      return res.json({ success: true, data: row[0] });
    }
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
}

export async function checkOut(req, res) {
  try {
    const id = req.params.id;
    const now = new Date();
    await query('UPDATE attendance SET check_out = ? WHERE id = ?', [now, id]);
    const row = await query('SELECT * FROM attendance WHERE id = ?', [id]);
    await logActivity({ admin_id: req.admin?.id || null, action: 'checkout', entity: 'attendance', entity_id: id, details: {}, ip_address: req.ip });
    return res.json({ success: true, data: row[0] });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
}

export async function bulkMarkAttendance(req, res) {
  try {
    const { date, status } = req.body; // status = present/absent/late
    const d = date || new Date().toISOString().slice(0,10);
    // get all active students
    const students = await query("SELECT s.id FROM students s JOIN admissions a ON a.student_id = s.id AND a.status = 'active' AND ? BETWEEN a.admission_date AND a.expiry_date", [d]);
    let count = 0;
    for (const s of students) {
      try {
        await query('INSERT INTO attendance (student_id, seat_id, date, status) VALUES (?, NULL, ?, ?) ON DUPLICATE KEY UPDATE status = ?', [s.id, d, status, status]);
        count++;
      } catch (e) {
        // continue
      }
    }
    await logActivity({ admin_id: req.admin?.id || null, action: 'bulk_mark', entity: 'attendance', entity_id: null, details: { date: d, status, count }, ip_address: req.ip });
    return res.json({ success: true, data: { marked: count } });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
}

export async function attendanceReport(req, res) {
  try {
    const student_id = req.params.student_id;
    const { month } = req.query; // YYYY-MM
    if (!month) return res.status(400).json({ success: false, message: 'month is required' });
    const rows = await query("SELECT date, status FROM attendance WHERE student_id = ? AND DATE_FORMAT(date, '%Y-%m') = ? ORDER BY date", [student_id, month]);
    return res.json({ success: true, data: rows });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
}
