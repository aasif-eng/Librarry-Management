import { query } from '../config/db.js';
import { generateStudentId, paginate } from '../utils/helpers.js';
import logActivity from '../utils/logger.js';

export async function listStudents(req, res) {
  try {
    const { search = '', status } = req.query;
    const { page, limit, offset } = paginate(req);
    const params = [];
    let where = 'WHERE 1=1';
    if (search) {
      where += ' AND (full_name LIKE ? OR student_id LIKE ? OR phone LIKE ? OR email LIKE ?)';
      const s = `%${search}%`;
      params.push(s, s, s, s);
    }
    if (status) {
      where += ' AND status = ?';
      params.push(status);
    }
    const totalRows = await query(`SELECT COUNT(*) as total FROM students ${where}`, params);
    const total = totalRows[0].total || 0;
    params.push(limit, offset);
    const rows = await query(`SELECT * FROM students ${where} ORDER BY id DESC LIMIT ? OFFSET ?`, params);
    return res.json({ success: true, data: { rows, total, page, limit } });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
}

export async function createStudent(req, res) {
  try {
    const data = req.body;
    const student_id = await generateStudentId();
    const params = [student_id, data.full_name, data.email || null, data.phone || null, data.cnic || null, data.date_of_birth || null, data.gender || null, data.photo_url || null, data.address || null, data.guardian_name || null, data.guardian_phone || null, data.education_level || null, data.institution || null, data.purpose || null, data.status || 'pending'];
    const result = await query('INSERT INTO students (student_id, full_name, email, phone, cnic, date_of_birth, gender, photo_url, address, guardian_name, guardian_phone, education_level, institution, purpose, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)', params);
    await logActivity({ admin_id: req.admin?.id || null, action: 'create', entity: 'students', entity_id: result.insertId, details: { student_id } , ip_address: req.ip });
    const created = await query('SELECT * FROM students WHERE id = ?', [result.insertId]);
    return res.json({ success: true, data: created[0] });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
}

export async function getStudent(req, res) {
  try {
    const id = req.params.id;
    const rows = await query('SELECT * FROM students WHERE id = ?', [id]);
    if (!rows.length) return res.status(404).json({ success: false, message: 'Student not found' });
    return res.json({ success: true, data: rows[0] });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
}

export async function updateStudent(req, res) {
  try {
    const id = req.params.id;
    const data = req.body;
    await query('UPDATE students SET full_name = ?, email = ?, phone = ?, cnic = ?, date_of_birth = ?, gender = ?, photo_url = ?, address = ?, guardian_name = ?, guardian_phone = ?, education_level = ?, institution = ?, purpose = ?, status = ? WHERE id = ?', [data.full_name, data.email || null, data.phone || null, data.cnic || null, data.date_of_birth || null, data.gender || null, data.photo_url || null, data.address || null, data.guardian_name || null, data.guardian_phone || null, data.education_level || null, data.institution || null, data.purpose || null, data.status || 'pending', id]);
    await logActivity({ admin_id: req.admin?.id || null, action: 'update', entity: 'students', entity_id: id, details: data, ip_address: req.ip });
    const updated = await query('SELECT * FROM students WHERE id = ?', [id]);
    return res.json({ success: true, data: updated[0] });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
}

export async function deleteStudent(req, res) {
  try {
    const id = req.params.id;
    await query("UPDATE students SET status = 'suspended' WHERE id = ?", [id]);
    await logActivity({ admin_id: req.admin?.id || null, action: 'suspend', entity: 'students', entity_id: id, details: {}, ip_address: req.ip });
    return res.json({ success: true, data: null });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
}
