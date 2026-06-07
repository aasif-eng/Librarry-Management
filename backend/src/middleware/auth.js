import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';
import { query } from '../config/db.js';

dotenv.config();

const JWT_SECRET = process.env.JWT_SECRET || 'change_this_secret';

export async function protect(req, res, next) {
  try {
    let token;
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      token = authHeader.split(' ')[1];
    } else if (req.cookies && req.cookies.token) {
      token = req.cookies.token;
    }

    if (!token) {
      return res.status(401).json({ success: false, message: 'Not authorized' });
    }

    const decoded = jwt.verify(token, JWT_SECRET);
    if (!decoded || !decoded.id) {
      return res.status(401).json({ success: false, message: 'Invalid token' });
    }

    const rows = await query('SELECT id, name, email, role, is_active FROM admins WHERE id = ?', [decoded.id]);
    const admin = rows && rows.length ? rows[0] : null;
    if (!admin || !admin.is_active) {
      return res.status(401).json({ success: false, message: 'Admin not found or inactive' });
    }

    req.admin = admin;
    next();
  } catch (err) {
    return res.status(401).json({ success: false, message: 'Authentication failed' });
  }
}

export function requireRole(...allowedRoles) {
  return (req, res, next) => {
    try {
      if (!req.admin) return res.status(401).json({ success: false, message: 'Not authorized' });
      if (!allowedRoles.includes(req.admin.role)) {
        return res.status(403).json({ success: false, message: 'Forbidden' });
      }
      next();
    } catch (err) {
      return res.status(500).json({ success: false, message: 'Server error' });
    }
  };
}
