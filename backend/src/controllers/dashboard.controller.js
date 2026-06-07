import { query } from '../config/db.js';

export async function getStats(req, res) {
  try {
    const totalSeatsRow = await query('SELECT COUNT(*) as total FROM seats');
    const availableSeatsRow = await query('SELECT COUNT(*) as available FROM vw_available_seats');
    const activeStudentsRow = await query("SELECT COUNT(DISTINCT student_id) as active_students FROM admissions WHERE status = 'active'");
    const presentTodayRow = await query("SELECT COUNT(*) as present FROM attendance WHERE date = CURDATE() AND status = 'present'");
    const revenueRow = await query("SELECT IFNULL(SUM(amount),0) as collected FROM payments WHERE month_year = DATE_FORMAT(CURDATE(), '%Y-%m') AND status = 'paid'");
    const overdueRow = await query("SELECT COUNT(*) as overdue FROM payments WHERE status = 'overdue'");

    const stats = {
      totalSeats: totalSeatsRow[0].total || 0,
      availableSeats: availableSeatsRow[0].available || 0,
      activeStudents: activeStudentsRow[0].active_students || 0,
      presentToday: presentTodayRow[0].present || 0,
      revenueThisMonth: revenueRow[0].collected || 0,
      overdueFees: overdueRow[0].overdue || 0
    };

    // occupancy by section
    const sectionRows = await query("SELECT s.section, COUNT(*) as total, SUM(CASE WHEN a.id IS NOT NULL THEN 1 ELSE 0 END) as occupied FROM seats s LEFT JOIN admissions a ON a.seat_id = s.id AND a.status = 'active' AND CURDATE() BETWEEN a.admission_date AND a.expiry_date GROUP BY s.section");

    // 7-day attendance series (present counts per day, oldest -> newest)
    const attendance7 = await query(
      `SELECT d.date,
              IFNULL(SUM(CASE WHEN att.status = 'present' THEN 1 ELSE 0 END), 0) AS present,
              IFNULL(SUM(CASE WHEN att.status = 'absent'  THEN 1 ELSE 0 END), 0) AS absent,
              IFNULL(SUM(CASE WHEN att.status = 'late'    THEN 1 ELSE 0 END), 0) AS late
       FROM (
         SELECT CURDATE() AS date
         UNION ALL SELECT CURDATE() - INTERVAL 1 DAY
         UNION ALL SELECT CURDATE() - INTERVAL 2 DAY
         UNION ALL SELECT CURDATE() - INTERVAL 3 DAY
         UNION ALL SELECT CURDATE() - INTERVAL 4 DAY
         UNION ALL SELECT CURDATE() - INTERVAL 5 DAY
         UNION ALL SELECT CURDATE() - INTERVAL 6 DAY
       ) d
       LEFT JOIN attendance att ON att.date = d.date
       GROUP BY d.date
       ORDER BY d.date ASC`
    );

    // last 5 notices
    const notices = await query('SELECT * FROM notices WHERE published = 1 ORDER BY created_at DESC LIMIT 5');

    return res.json({ success: true, data: { stats, sectionRows, attendance7, notices } });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
}
