import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';
import { query } from '../config/db.js';
import logActivity from '../utils/logger.js';

dotenv.config();
const JWT_SECRET = process.env.JWT_SECRET || 'change_this_secret';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '8h';

export async function login(req, res) {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ success: false, message: 'Email and password are required' });

    const rows = await query('SELECT * FROM admins WHERE email = ?', [email]);
    const admin = rows && rows.length ? rows[0] : null;
    if (!admin) return res.status(401).json({ success: false, message: 'Invalid credentials' });
    if (!admin.is_active) return res.status(403).json({ success: false, message: 'Account is inactive' });

    const match = await bcrypt.compare(password, admin.password_hash);
    if (!match) return res.status(401).json({ success: false, message: 'Invalid credentials' });

    const token = jwt.sign({ id: admin.id, role: admin.role }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
    // update last_login
    await query('UPDATE admins SET last_login = ? WHERE id = ?', [new Date(), admin.id]);
    await logActivity({ admin_id: admin.id, action: 'login', entity: 'admins', entity_id: admin.id, details: { ip: req.ip } });

    res.cookie('token', token, { httpOnly: true, secure: process.env.NODE_ENV === 'production', maxAge: 1000 * 60 * 60 * 8 });
    const { password_hash, ...safe } = admin;
    return res.json({ success: true, data: { token, admin: safe } });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
}

export async function logout(req, res) {
  try {
    res.clearCookie('token');
    return res.json({ success: true, data: null });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Server error' });
  }
}

export async function me(req, res) {
  try {
    if (!req.admin) return res.status(401).json({ success: false, message: 'Not authenticated' });
    return res.json({ success: true, data: req.admin });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Server error' });
  }
}
