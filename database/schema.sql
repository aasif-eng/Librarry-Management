-- Database: library_management
-- Full schema for Library Management System

DROP DATABASE IF EXISTS library_management;
CREATE DATABASE library_management CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE library_management;

SET @@session.time_zone = '+00:00';

-- 1) library_config: single-row config
CREATE TABLE library_config (
  id INT PRIMARY KEY AUTO_INCREMENT,
  library_name VARCHAR(255) NOT NULL,
  total_seats INT NOT NULL DEFAULT 0,
  open_time TIME NOT NULL,
  close_time TIME NOT NULL,
  monthly_fee DECIMAL(10,2) NOT NULL DEFAULT 0,
  address TEXT,
  contact VARCHAR(100),
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- 2) admins
CREATE TABLE admins (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('super_admin','admin','receptionist') NOT NULL DEFAULT 'admin',
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  last_login DATETIME,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 3) seats
CREATE TABLE seats (
  id INT PRIMARY KEY AUTO_INCREMENT,
  seat_number VARCHAR(20) NOT NULL UNIQUE,
  section VARCHAR(100) NOT NULL,
  seat_type ENUM('regular','premium','disabled_friendly') NOT NULL DEFAULT 'regular',
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 4) students
CREATE TABLE students (
  id INT PRIMARY KEY AUTO_INCREMENT,
  student_id VARCHAR(20) NOT NULL UNIQUE,
  full_name VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE,
  phone VARCHAR(50),
  cnic VARCHAR(50),
  date_of_birth DATE,
  gender ENUM('male','female','other'),
  photo_url VARCHAR(1024),
  address TEXT,
  guardian_name VARCHAR(255),
  guardian_phone VARCHAR(50),
  education_level VARCHAR(255),
  institution VARCHAR(255),
  purpose TEXT,
  status ENUM('active','suspended','expired','pending') NOT NULL DEFAULT 'pending',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- 5) admissions
CREATE TABLE admissions (
  id INT PRIMARY KEY AUTO_INCREMENT,
  student_id INT NOT NULL,
  seat_id INT NOT NULL,
  admission_date DATE NOT NULL,
  expiry_date DATE NOT NULL,
  shift ENUM('morning','afternoon','evening','full_day') NOT NULL DEFAULT 'full_day',
  shift_start TIME,
  shift_end TIME,
  monthly_fee DECIMAL(10,2) NOT NULL DEFAULT 0,
  status ENUM('active','cancelled','expired') NOT NULL DEFAULT 'active',
  notes TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
  FOREIGN KEY (seat_id) REFERENCES seats(id) ON DELETE RESTRICT
);

-- 6) attendance
CREATE TABLE attendance (
  id INT PRIMARY KEY AUTO_INCREMENT,
  student_id INT NOT NULL,
  seat_id INT NULL,
  date DATE NOT NULL,
  check_in DATETIME,
  check_out DATETIME,
  duration_mins INT GENERATED ALWAYS AS (IF(check_in IS NOT NULL AND check_out IS NOT NULL, TIMESTAMPDIFF(MINUTE, check_in, check_out), NULL)) VIRTUAL,
  status ENUM('present','absent','late','half_day','leave') DEFAULT 'absent',
  notes TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_attendance_student_date (student_id, date),
  FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
  FOREIGN KEY (seat_id) REFERENCES seats(id) ON DELETE SET NULL
);

-- 7) leave_requests
CREATE TABLE leave_requests (
  id INT PRIMARY KEY AUTO_INCREMENT,
  student_id INT NOT NULL,
  from_date DATE NOT NULL,
  to_date DATE NOT NULL,
  reason TEXT,
  status ENUM('pending','approved','rejected') DEFAULT 'pending',
  reviewed_by INT,
  reviewed_at DATETIME,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
  FOREIGN KEY (reviewed_by) REFERENCES admins(id) ON DELETE SET NULL
);

-- 8) payments
CREATE TABLE payments (
  id INT PRIMARY KEY AUTO_INCREMENT,
  student_id INT NOT NULL,
  admission_id INT,
  amount DECIMAL(10,2) NOT NULL,
  payment_date DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  payment_method ENUM('cash','bank_transfer','online','cheque') DEFAULT 'cash',
  reference_no VARCHAR(255),
  month_year VARCHAR(7) NOT NULL,
  status ENUM('paid','pending','overdue','refunded') DEFAULT 'paid',
  collected_by INT,
  notes TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
  FOREIGN KEY (admission_id) REFERENCES admissions(id) ON DELETE SET NULL,
  FOREIGN KEY (collected_by) REFERENCES admins(id) ON DELETE SET NULL
);

-- 9) books
CREATE TABLE books (
  id INT PRIMARY KEY AUTO_INCREMENT,
  isbn VARCHAR(40) UNIQUE,
  title VARCHAR(500) NOT NULL,
  author VARCHAR(255),
  publisher VARCHAR(255),
  category VARCHAR(255),
  total_copies INT NOT NULL DEFAULT 1,
  available_copies INT NOT NULL DEFAULT 1,
  shelf_location VARCHAR(255),
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 10) book_issues
CREATE TABLE book_issues (
  id INT PRIMARY KEY AUTO_INCREMENT,
  book_id INT NOT NULL,
  student_id INT NOT NULL,
  issue_date DATE NOT NULL,
  due_date DATE NOT NULL,
  return_date DATE,
  fine_amount DECIMAL(10,2) NOT NULL DEFAULT 0,
  fine_paid TINYINT(1) NOT NULL DEFAULT 0,
  status ENUM('issued','returned','overdue','lost') DEFAULT 'issued',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (book_id) REFERENCES books(id) ON DELETE CASCADE,
  FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE
);

-- 11) notices
CREATE TABLE notices (
  id INT PRIMARY KEY AUTO_INCREMENT,
  title VARCHAR(255) NOT NULL,
  body TEXT NOT NULL,
  type ENUM('general','urgent','fee','holiday','event') DEFAULT 'general',
  target ENUM('all','active','shift_morning','shift_evening') DEFAULT 'all',
  published TINYINT(1) DEFAULT 0,
  expires_at DATE,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 12) activity_log
CREATE TABLE activity_log (
  id INT PRIMARY KEY AUTO_INCREMENT,
  admin_id INT,
  action VARCHAR(255) NOT NULL,
  entity VARCHAR(100),
  entity_id VARCHAR(100),
  details JSON,
  ip_address VARCHAR(100),
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (admin_id) REFERENCES admins(id) ON DELETE SET NULL
);

-- Indexes
CREATE INDEX idx_admissions_student ON admissions(student_id);
CREATE INDEX idx_admissions_seat ON admissions(seat_id);
CREATE INDEX idx_payments_month ON payments(month_year);
CREATE INDEX idx_book_issues_due ON book_issues(due_date);

-- Views
-- vw_available_seats: seats not occupied today (no active admission covering today)
CREATE VIEW vw_available_seats AS
SELECT s.* FROM seats s
LEFT JOIN admissions a ON a.seat_id = s.id AND a.status = 'active' AND CURDATE() BETWEEN a.admission_date AND a.expiry_date
WHERE a.id IS NULL AND s.is_active = 1;

-- vw_today_attendance: students + today's attendance status
CREATE VIEW vw_today_attendance AS
SELECT st.id AS student_id, st.student_id AS student_code, st.full_name, a.status AS admission_status, att.status AS attendance_status, att.check_in, att.check_out
FROM students st
LEFT JOIN admissions a ON a.student_id = st.id AND a.status = 'active' AND CURDATE() BETWEEN a.admission_date AND a.expiry_date
LEFT JOIN attendance att ON att.student_id = st.id AND att.date = CURDATE();

-- vw_overdue_fees: pending/overdue payments with student info
CREATE VIEW vw_overdue_fees AS
SELECT p.*, s.student_id AS student_code, s.full_name, a.seat_id
FROM payments p
LEFT JOIN students s ON s.id = p.student_id
LEFT JOIN admissions a ON a.id = p.admission_id
WHERE p.status IN ('pending','overdue') AND STR_TO_DATE(CONCAT(p.month_year,'-01'), '%Y-%m-%d') < DATE_FORMAT(CURDATE(), '%Y-%m-01');

-- vw_overdue_books
CREATE VIEW vw_overdue_books AS
SELECT bi.*, b.title, s.full_name, s.student_id AS student_code
FROM book_issues bi
JOIN books b ON b.id = bi.book_id
JOIN students s ON s.id = bi.student_id
WHERE bi.status = 'issued' AND bi.due_date < CURDATE();

-- Seed data
-- Super admin (email: admin@library.com, password: Admin@123)
-- password_hash is a real bcryptjs hash of "Admin@123"
INSERT INTO admins (name, email, password_hash, role, is_active, created_at) VALUES
('Super Admin', 'admin@library.com', '$2a$10$1Qz6YfumNFtF/.ftGCZTpOndsuPRPP7gRIQGSU9uaA7RByfYiRoLy', 'super_admin', 1, NOW());

-- Library config
INSERT INTO library_config (library_name, total_seats, open_time, close_time, monthly_fee, address, contact) VALUES
('Central City Library', 100, '08:00:00', '20:00:00', 1500.00, '123 Library St, City', '+92-300-0000000');

-- 10 sample seats A-01 .. A-10 Ground Floor
INSERT INTO seats (seat_number, section, seat_type, is_active) VALUES
('A-01','Ground Floor','regular',1),
('A-02','Ground Floor','regular',1),
('A-03','Ground Floor','regular',1),
('A-04','Ground Floor','regular',1),
('A-05','Ground Floor','premium',1),
('A-06','Ground Floor','regular',1),
('A-07','Ground Floor','regular',1),
('A-08','Ground Floor','regular',1),
('A-09','Ground Floor','disabled_friendly',1),
('A-10','Ground Floor','premium',1);

-- 3 sample students
INSERT INTO students (student_id, full_name, email, phone, cnic, date_of_birth, gender, address, guardian_name, guardian_phone, education_level, institution, purpose, status)
VALUES
('LIB-2026-0001','Ali Khan','ali@example.com','+92-300-1111111','12345-1234567-1','2000-05-15','male','House 1, Street A','Mr. Khan','+92-300-2222222','Undergraduate','City College','Study','active'),
('LIB-2026-0002','Sara Ahmed','sara@example.com','+92-300-3333333','23456-2345678-2','2001-07-20','female','House 2, Street B','Mrs. Ahmed','+92-300-4444444','Undergraduate','City College','Research','active'),
('LIB-2026-0003','Zain Malik','zain@example.com','+92-300-5555555','34567-3456789-3','1999-11-30','male','House 3, Street C','Mr. Malik','+92-300-6666666','Graduate','State University','Study','active');

-- Admissions for those students to A-01, A-02, A-03
INSERT INTO admissions (student_id, seat_id, admission_date, expiry_date, shift, shift_start, shift_end, monthly_fee, status)
VALUES
(1, 1, CURDATE() - INTERVAL 30 DAY, CURDATE() + INTERVAL 335 DAY, 'full_day', '08:00:00', '20:00:00', 1500.00, 'active'),
(2, 2, CURDATE() - INTERVAL 60 DAY, CURDATE() + INTERVAL 305 DAY, 'morning', '08:00:00', '12:00:00', 1200.00, 'active'),
(3, 3, CURDATE() - INTERVAL 10 DAY, CURDATE() + INTERVAL 355 DAY, 'evening', '16:00:00', '20:00:00', 1000.00, 'active');

-- Sample books
INSERT INTO books (isbn, title, author, publisher, category, total_copies, available_copies, shelf_location)
VALUES
('978-0140449136','Meditations','Marcus Aurelius','Penguin','Philosophy',3,3,'Shelf A1'),
('978-0199535569','Pride and Prejudice','Jane Austen','Oxford','Fiction',2,2,'Shelf B2');

-- Sample book_issues (none issued initially)

-- Generate a few payments for sample students
INSERT INTO payments (student_id, admission_id, amount, payment_date, payment_method, reference_no, month_year, status, collected_by)
VALUES
(1,1,1500.00, NOW() - INTERVAL 10 DAY,'cash','REF1001', DATE_FORMAT(NOW() - INTERVAL 1 MONTH, '%Y-%m'), 'paid', 1),
(2,2,1200.00, NOW() - INTERVAL 40 DAY,'bank_transfer','REF1002', DATE_FORMAT(NOW() - INTERVAL 2 MONTH, '%Y-%m'), 'pending', 1);

-- Sample notices
INSERT INTO notices (title, body, type, target, published, expires_at) VALUES
('Welcome Back','<p>Library is open for the new term.</p>','general','all',1, DATE_ADD(CURDATE(), INTERVAL 30 DAY));

-- End of schema
