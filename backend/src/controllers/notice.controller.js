import { query } from '../config/db.js';
import logActivity from '../utils/logger.js';

export async function listNotices(req, res) {
  try {
    const rows = await query('SELECT * FROM notices WHERE published = 1 AND (expires_at IS NULL OR expires_at >= CURDATE()) ORDER BY created_at DESC');
    return res.json({ success: true, data: rows });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
}

export async function createNotice(req, res) {
  try {
    const { title, body, type = 'general', target = 'all', published = 0, expires_at = null } = req.body;
    const result = await query('INSERT INTO notices (title, body, type, target, published, expires_at) VALUES (?, ?, ?, ?, ?, ?)', [title, body, type, target, published, expires_at]);
    await logActivity({ admin_id: req.admin?.id || null, action: 'create', entity: 'notices', entity_id: result.insertId, details: { title }, ip_address: req.ip });
    const created = await query('SELECT * FROM notices WHERE id = ?', [result.insertId]);
    return res.json({ success: true, data: created[0] });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
}

export async function updateNotice(req, res) {
  try {
    const id = req.params.id;
    const { title, body, type, target, published, expires_at } = req.body;
    await query('UPDATE notices SET title = ?, body = ?, type = ?, target = ?, published = ?, expires_at = ? WHERE id = ?', [title, body, type, target, published, expires_at, id]);
    await logActivity({ admin_id: req.admin?.id || null, action: 'update', entity: 'notices', entity_id: id, details: req.body, ip_address: req.ip });
    const updated = await query('SELECT * FROM notices WHERE id = ?', [id]);
    return res.json({ success: true, data: updated[0] });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
}

export async function deleteNotice(req, res) {
  try {
    const id = req.params.id;
    await query('DELETE FROM notices WHERE id = ?', [id]);
    await logActivity({ admin_id: req.admin?.id || null, action: 'delete', entity: 'notices', entity_id: id, details: {}, ip_address: req.ip });
    return res.json({ success: true, data: null });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
}
