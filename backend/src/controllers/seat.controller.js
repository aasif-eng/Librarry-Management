import { query } from '../config/db.js';
import logActivity from '../utils/logger.js';

export async function listSeats(req, res) {
  try {
    // Include occupancy join: whether there's an active admission covering today
    const rows = await query(`SELECT s.*, (CASE WHEN a.id IS NOT NULL THEN 1 ELSE 0 END) AS occupied, a.student_id AS occupant_student_id, st.full_name FROM seats s LEFT JOIN admissions a ON a.seat_id = s.id AND a.status = 'active' AND CURDATE() BETWEEN a.admission_date AND a.expiry_date LEFT JOIN students st ON st.id = a.student_id ORDER BY s.section, s.seat_number`);
    return res.json({ success: true, data: rows });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
}

export async function availableSeats(req, res) {
  try {
    const rows = await query('SELECT * FROM vw_available_seats');
    return res.json({ success: true, data: rows });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
}

// Compute the next seat_number for a section/prefix, e.g. "A-11".
// Looks at all existing seats sharing the prefix and increments the highest suffix,
// so it stays unique even after seats are deleted out of order.
async function computeNextSeatNumber(section, prefix) {
  const pfx = (prefix && String(prefix).toUpperCase()) || String(section || 'S').split(' ')[0].charAt(0).toUpperCase() || 'S';
  const rows = await query('SELECT seat_number FROM seats WHERE seat_number LIKE ?', [`${pfx}-%`]);
  let max = 0;
  for (const row of rows) {
    const num = parseInt(String(row.seat_number).split('-')[1], 10);
    if (!isNaN(num) && num > max) max = num;
  }
  const next = String(max + 1).padStart(2, '0');
  return `${pfx}-${next}`;
}

export async function createSeat(req, res) {
  try {
    const { section = 'Ground Floor', seat_type = 'regular', is_active = 1, prefix } = req.body;
    // seat_number is auto-generated — never taken from input.
    const seat_number = await computeNextSeatNumber(section, prefix);
    const result = await query('INSERT INTO seats (seat_number, section, seat_type, is_active) VALUES (?, ?, ?, ?)', [seat_number, section, seat_type, is_active]);
    await logActivity({ admin_id: req.admin?.id || null, action: 'create', entity: 'seats', entity_id: result.insertId, details: { seat_number }, ip_address: req.ip });
    const created = await query('SELECT * FROM seats WHERE id = ?', [result.insertId]);
    return res.json({ success: true, data: created[0] });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
}

export async function bulkCreateSeats(req, res) {
  try {
    const { count = 10, section, seat_type = 'regular', prefix } = req.body;
    if (!section) return res.status(400).json({ success: false, message: 'section is required' });
    const created = [];
    for (let i = 0; i < count; i++) {
      const seat_number = await computeNextSeatNumber(section, prefix);
      const r = await query('INSERT INTO seats (seat_number, section, seat_type, is_active) VALUES (?, ?, ?, ?)', [seat_number, section, seat_type, 1]);
      created.push({ id: r.insertId, seat_number });
    }
    await logActivity({ admin_id: req.admin?.id || null, action: 'bulk_create', entity: 'seats', entity_id: null, details: { count, section, createdCount: created.length }, ip_address: req.ip });
    return res.json({ success: true, data: created });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
}

export async function updateSeat(req, res) {
  try {
    const id = req.params.id;
    // Partial update: only touch the fields that were sent (e.g. just is_active for the active/inactive toggle).
    const fields = [];
    const values = [];
    for (const key of ['seat_number', 'section', 'seat_type', 'is_active']) {
      if (req.body[key] !== undefined) {
        fields.push(`${key} = ?`);
        values.push(req.body[key]);
      }
    }
    if (!fields.length) return res.status(400).json({ success: false, message: 'No fields to update' });
    values.push(id);
    await query(`UPDATE seats SET ${fields.join(', ')} WHERE id = ?`, values);
    await logActivity({ admin_id: req.admin?.id || null, action: 'update', entity: 'seats', entity_id: id, details: req.body, ip_address: req.ip });
    const updated = await query('SELECT * FROM seats WHERE id = ?', [id]);
    return res.json({ success: true, data: updated[0] });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
}

export async function deleteSeat(req, res) {
  try {
    const id = req.params.id;
    // Block deletion when the seat is referenced by an admission (seat_id FK is ON DELETE RESTRICT).
    const refs = await query('SELECT COUNT(*) AS cnt FROM admissions WHERE seat_id = ?', [id]);
    if (refs[0]?.cnt > 0) {
      return res.status(409).json({ success: false, message: 'Cannot delete: seat has linked admissions. Mark it inactive instead.' });
    }
    const result = await query('DELETE FROM seats WHERE id = ?', [id]);
    if (!result.affectedRows) return res.status(404).json({ success: false, message: 'Seat not found' });
    await logActivity({ admin_id: req.admin?.id || null, action: 'delete', entity: 'seats', entity_id: id, details: {}, ip_address: req.ip });
    return res.json({ success: true });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
}
