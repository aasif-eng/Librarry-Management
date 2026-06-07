import cron from 'node-cron';
import { query } from '../config/db.js';
import { generateMonthlyDues, markOverduePayments } from './fee.service.js';
import logActivity from '../utils/logger.js';

export function startCronJobs() {
  // Every day at 00:05 — expire admissions past expiry_date.
  cron.schedule('5 0 * * *', async () => {
    try {
      const res = await query("UPDATE admissions SET status = 'expired' WHERE expiry_date < CURDATE() AND status <> 'expired'");
      await logActivity({ action: 'expire_admissions', details: { affected: res.affectedRows } });
    } catch (err) {
      console.error('Cron expire admissions failed', err);
    }
  }, { timezone: 'UTC' });

  // Every day at 00:10 — mark book_issues as overdue if past due_date.
  cron.schedule('10 0 * * *', async () => {
    try {
      const res = await query("UPDATE book_issues SET status = 'overdue', fine_amount = GREATEST(0, DATEDIFF(CURDATE(), due_date) * 10) WHERE status = 'issued' AND due_date < CURDATE()");
      await logActivity({ action: 'mark_overdue_books', details: { affected: res.affectedRows } });
    } catch (err) {
      console.error('Cron mark overdue books failed', err);
    }
  }, { timezone: 'UTC' });

  // 1st of every month at 09:00 — auto-generate pending payment records for all active admissions (month_year = current month).
  cron.schedule('0 9 1 * *', async () => {
    try {
      const now = new Date();
      const monthYear = now.toISOString().slice(0,7); // YYYY-MM
      const created = await generateMonthlyDues(monthYear);
      await logActivity({ action: 'generate_month_dues_cron', details: { monthYear, created } });
    } catch (err) {
      console.error('Cron generate monthly dues failed', err);
    }
  }, { timezone: 'UTC' });

  // Every day at 23:55 — mark payments overdue if month_year < current month AND status = pending.
  cron.schedule('55 23 * * *', async () => {
    try {
      const now = new Date();
      const monthYear = now.toISOString().slice(0,7);
      const affected = await markOverduePayments(monthYear);
      await logActivity({ action: 'mark_payments_overdue_cron', details: { monthYear, affected } });
    } catch (err) {
      console.error('Cron mark payments overdue failed', err);
    }
  }, { timezone: 'UTC' });
}

export default startCronJobs;
