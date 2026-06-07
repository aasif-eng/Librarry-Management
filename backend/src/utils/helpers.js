import { query } from '../config/db.js';

export async function generateStudentId() {
  // Format: LIB-YYYY-NNNN
  const year = new Date().getFullYear();
  const like = `LIB-${year}-%`;
  const rows = await query('SELECT student_id FROM students WHERE student_id LIKE ? ORDER BY id DESC LIMIT 1', [like]);
  let next = 1;
  if (rows && rows.length) {
    const last = rows[0].student_id; // LIB-YYYY-NNNN
    const parts = last.split('-');
    const num = parseInt(parts[2], 10);
    if (!isNaN(num)) next = num + 1;
  }
  return `LIB-${year}-${String(next).padStart(4, '0')}`;
}

export function paginate(req) {
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(100, parseInt(req.query.limit, 10) || 10);
  const offset = (page - 1) * limit;
  return { page, limit, offset };
}

export function formatDateSQL(date) {
  if (!date) return null;
  const d = new Date(date);
  return d.toISOString().slice(0, 19).replace('T', ' ');
}

export function formatCurrency(amount) {
  return `₨ ${Number(amount).toLocaleString('en-PK')}`;
}
