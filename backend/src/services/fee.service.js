import { query } from '../config/db.js';
import { formatDateSQL } from '../utils/helpers.js';
import logActivity from '../utils/logger.js';

export async function generateMonthlyDues(monthYear, adminId = null) {
  // Create pending payment records for all active admissions for given monthYear (YYYY-MM)
  const admissions = await query("SELECT id, student_id, monthly_fee FROM admissions WHERE status = 'active'");
  const created = [];
  for (const a of admissions) {
    // check if payment already exists
    const exists = await query('SELECT id FROM payments WHERE admission_id = ? AND month_year = ?', [a.id, monthYear]);
    if (exists && exists.length) continue;
    const amount = Number(a.monthly_fee || 0);
    const res = await query('INSERT INTO payments (student_id, admission_id, amount, payment_date, payment_method, reference_no, month_year, status, collected_by) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)', [
      a.student_id,
      a.id,
      amount,
      formatDateSQL(new Date()),
      'pending',
      null,
      monthYear,
      'pending',
      adminId
    ]);
    created.push(res.insertId);
  }
  if (adminId) await logActivity({ admin_id: adminId, action: 'generate_monthly_dues', entity: 'payments', entity_id: null, details: { monthYear, createdCount: created.length } });
  return created.length;
}

export async function markOverduePayments(currentMonthYear, adminId = null) {
  // Mark payments with status=pending and month_year < currentMonthYear as overdue
  const res = await query("UPDATE payments SET status = 'overdue' WHERE status = 'pending' AND STR_TO_DATE(CONCAT(month_year,'-01'), '%Y-%m-%d') < STR_TO_DATE(CONCAT(?, '-01'), '%Y-%m-%d')", [currentMonthYear]);
  if (adminId) await logActivity({ admin_id: adminId, action: 'mark_overdue_payments', entity: 'payments', entity_id: null, details: { currentMonthYear } });
  return res.affectedRows || 0;
}
