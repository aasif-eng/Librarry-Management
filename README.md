# Library Management System

A production-ready, full-stack Library Management System for seat-based study libraries:
admissions, seat maps, daily attendance, fees, books, notices and role-based admin access.

## Tech Stack
- **Backend:** Node.js 20 (ES Modules), Express 4, MySQL 8 (`mysql2/promise` pool),
  JWT + bcryptjs auth, zod validation, node-cron, helmet/cors/morgan.
- **Frontend:** Next.js 14 (App Router, TypeScript), shadcn/ui (Radix) + Tailwind CSS,
  axios, react-hook-form + zod, @tanstack/react-table, recharts, sonner.

## Prerequisites
- Node.js 20
- MySQL 8

## Database setup
Run:

```bash
mysql -u root -p < database/schema.sql
```

## Backend setup
```bash
cd backend
npm install
cp .env.example .env
# edit .env with DB credentials
npm run dev
```

## Frontend setup
```bash
cd frontend
npm install
cp .env.local.example .env.local
npm run dev
```

## Default login
- Email: `admin@library.com`
- Password: `Admin@123`

## API Endpoints
All endpoints respond with `{ success: true, data: ... }` or `{ success: false, message: '...' }`

Auth
- POST /api/auth/login
- POST /api/auth/logout
- GET  /api/auth/me

Students
- GET    /api/students
- POST   /api/students
- GET    /api/students/:id
- PUT    /api/students/:id
- DELETE /api/students/:id

Seats
- GET  /api/seats
- GET  /api/seats/available
- POST /api/seats
- POST /api/seats/bulk
- PUT  /api/seats/:id

Admissions
- GET  /api/admissions
- POST /api/admissions
- PUT  /api/admissions/:id
- PUT  /api/admissions/:id/cancel
- PUT  /api/admissions/:id/renew

Attendance
- GET  /api/attendance
- POST /api/attendance/checkin
- PUT  /api/attendance/:id/checkout
- POST /api/attendance/bulk
- GET  /api/attendance/report/:student_id

Leave
- GET  /api/leave
- POST /api/leave
- PUT  /api/leave/:id/approve
- PUT  /api/leave/:id/reject

Payments
- GET  /api/payments
- POST /api/payments
- GET  /api/payments/overdue
- GET  /api/payments/receipt/:id

Books
- GET  /api/books
- POST /api/books
- GET  /api/books/issues            (optional ?student_id=&status=)
- GET  /api/books/overdue
- POST /api/books/issue
- PUT  /api/books/return/:issue_id

Notices
- GET /api/notices
- POST /api/notices
- PUT /api/notices/:id
- DELETE /api/notices/:id

Admins
- GET  /api/admins
- POST /api/admins
- PUT  /api/admins/:id
- PUT  /api/admins/:id/toggle-active

Dashboard
- GET /api/dashboard/stats

Config
- GET /api/config
- PUT /api/config


## Cron Jobs (configured in backend)
- Every day 00:05 — expire admissions past expiry_date
- Every day 00:10 — mark overdue book issues
- 1st of month 09:00 — generate monthly dues
- Every day 23:55 — mark overdue payments


## Notes
- JWT stored in HttpOnly cookie and in localStorage as fallback
- Dates are displayed in DD-MMM-YYYY format
- Monetary values displayed as `₨ X,XXX`

