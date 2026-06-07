import { query } from '../config/db.js';
import bcrypt from 'bcryptjs';
import logActivity from '../utils/logger.js';

export async function listAdmins(req, res) {
  try {
    const rows = await query('SELECT id, name, email, role, is_active, last_login, created_at FROM admins ORDER BY id DESC');
    return res.json({ success: true, data: rows });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
}

export async function createAdmin(req, res) {
  try {
    const { name, email, password, role = 'admin', is_active = 1 } = req.body;
    const hash = await bcrypt.hash(password, 10);
    const result = await query('INSERT INTO admins (name, email, password_hash, role, is_active) VALUES (?, ?, ?, ?, ?)', [name, email, hash, role, is_active]);
    await logActivity({ admin_id: req.admin?.id || null, action: 'create', entity: 'admins', entity_id: result.insertId, details: { email }, ip_address: req.ip });
    const created = await query('SELECT id, name, email, role, is_active, last_login, created_at FROM admins WHERE id = ?', [result.insertId]);
    return res.json({ success: true, data: created[0] });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
}

export async function updateAdmin(req, res) {
  try {
    const id = req.params.id;
    const { name, email, role, is_active } = req.body;
    await query('UPDATE admins SET name = ?, email = ?, role = ?, is_active = ? WHERE id = ?', [name, email, role, is_active, id]);
    await logActivity({ admin_id: req.admin?.id || null, action: 'update', entity: 'admins', entity_id: id, details: req.body, ip_address: req.ip });
    const updated = await query('SELECT id, name, email, role, is_active, last_login, created_at FROM admins WHERE id = ?', [id]);
    return res.json({ success: true, data: updated[0] });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
}

export async function toggleActive(req, res) {
  try {
    const id = req.params.id;
    const admin = await query('SELECT is_active FROM admins WHERE id = ?', [id]);
    if (!admin.length) return res.status(404).json({ success: false, message: 'Admin not found' });
    const newState = admin[0].is_active ? 0 : 1;
    await query('UPDATE admins SET is_active = ? WHERE id = ?', [newState, id]);
    await logActivity({ admin_id: req.admin?.id || null, action: 'toggle_active', entity: 'admins', entity_id: id, details: { is_active: newState }, ip_address: req.ip });
    const updated = await query('SELECT id, name, email, role, is_active, last_login, created_at FROM admins WHERE id = ?', [id]);
    return res.json({ success: true, data: updated[0] });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
}
