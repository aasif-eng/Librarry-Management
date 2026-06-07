import { query } from '../config/db.js';
import logActivity from '../utils/logger.js';

export async function listBooks(req, res) {
  try {
    const rows = await query('SELECT * FROM books ORDER BY title');
    return res.json({ success: true, data: rows });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
}

export async function createBook(req, res) {
  try {
    const { isbn, title, author, publisher, category, total_copies = 1, shelf_location } = req.body;
    const result = await query('INSERT INTO books (isbn, title, author, publisher, category, total_copies, available_copies, shelf_location) VALUES (?, ?, ?, ?, ?, ?, ?, ?)', [isbn, title, author, publisher, category, total_copies, total_copies, shelf_location]);
    await logActivity({ admin_id: req.admin?.id || null, action: 'create', entity: 'books', entity_id: result.insertId, details: { title }, ip_address: req.ip });
    const created = await query('SELECT * FROM books WHERE id = ?', [result.insertId]);
    return res.json({ success: true, data: created[0] });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
}

export async function listIssues(req, res) {
  try {
    const { student_id, status } = req.query;
    let where = 'WHERE 1=1';
    const params = [];
    if (student_id) { where += ' AND bi.student_id = ?'; params.push(student_id); }
    if (status) { where += ' AND bi.status = ?'; params.push(status); }
    const rows = await query(
      `SELECT bi.*, b.title, b.author, s.full_name, s.student_id AS student_code
       FROM book_issues bi
       JOIN books b ON b.id = bi.book_id
       JOIN students s ON s.id = bi.student_id
       ${where}
       ORDER BY bi.issue_date DESC`,
      params
    );
    return res.json({ success: true, data: rows });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
}

export async function overdueBooks(req, res) {
  try {
    const rows = await query('SELECT * FROM vw_overdue_books');
    return res.json({ success: true, data: rows });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
}

export async function issueBook(req, res) {
  try {
    const { book_id, student_id, issue_date, due_date } = req.body;
    // check availability
    const book = await query('SELECT * FROM books WHERE id = ?', [book_id]);
    if (!book.length || book[0].available_copies < 1) return res.status(400).json({ success: false, message: 'Book not available' });
    const result = await query('INSERT INTO book_issues (book_id, student_id, issue_date, due_date, status) VALUES (?, ?, ?, ?, ?)', [book_id, student_id, issue_date, due_date, 'issued']);
    // decrement available
    await query('UPDATE books SET available_copies = available_copies - 1 WHERE id = ?', [book_id]);
    await logActivity({ admin_id: req.admin?.id || null, action: 'issue', entity: 'book_issues', entity_id: result.insertId, details: { book_id, student_id }, ip_address: req.ip });
    const created = await query('SELECT bi.*, b.title, s.full_name FROM book_issues bi JOIN books b ON b.id = bi.book_id JOIN students s ON s.id = bi.student_id WHERE bi.id = ?', [result.insertId]);
    return res.json({ success: true, data: created[0] });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
}

export async function returnBook(req, res) {
  try {
    const issue_id = req.params.issue_id;
    const issue = await query('SELECT * FROM book_issues WHERE id = ?', [issue_id]);
    if (!issue.length) return res.status(404).json({ success: false, message: 'Issue record not found' });
    const bi = issue[0];
    const today = new Date().toISOString().slice(0,10);
    let fine = 0;
    if (bi.due_date && new Date(bi.due_date) < new Date(today)) {
      const diff = Math.ceil((new Date(today) - new Date(bi.due_date)) / (1000*60*60*24));
      fine = diff * 10;
    }
    await query('UPDATE book_issues SET return_date = ?, fine_amount = ?, fine_paid = ?, status = ? WHERE id = ?', [today, fine, fine > 0 ? 0 : 1, 'returned', issue_id]);
    await query('UPDATE books SET available_copies = available_copies + 1 WHERE id = ?', [bi.book_id]);
    await logActivity({ admin_id: req.admin?.id || null, action: 'return', entity: 'book_issues', entity_id: issue_id, details: { fine }, ip_address: req.ip });
    const updated = await query('SELECT * FROM book_issues WHERE id = ?', [issue_id]);
    return res.json({ success: true, data: updated[0] });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
}
