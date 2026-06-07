export type Role = 'super_admin' | 'admin' | 'receptionist';

export interface Admin {
  id: number;
  name: string;
  email: string;
  role: Role;
  is_active: number;
  last_login?: string | null;
  created_at?: string;
}

export type StudentStatus = 'active' | 'suspended' | 'expired' | 'pending';

export interface Student {
  id: number;
  student_id: string;
  full_name: string;
  email?: string | null;
  phone?: string | null;
  cnic?: string | null;
  date_of_birth?: string | null;
  gender?: 'male' | 'female' | 'other' | null;
  photo_url?: string | null;
  address?: string | null;
  guardian_name?: string | null;
  guardian_phone?: string | null;
  education_level?: string | null;
  institution?: string | null;
  purpose?: string | null;
  status: StudentStatus;
  created_at?: string;
  updated_at?: string;
}

export interface Seat {
  id: number;
  seat_number: string;
  section: string;
  seat_type: 'regular' | 'premium' | 'disabled_friendly';
  is_active: number;
  occupied?: number;
  occupant_student_id?: number | null;
  full_name?: string | null;
}

export type Shift = 'morning' | 'afternoon' | 'evening' | 'full_day';

export interface Admission {
  id: number;
  student_id: number;
  seat_id: number;
  admission_date: string;
  expiry_date: string;
  shift: Shift;
  shift_start?: string | null;
  shift_end?: string | null;
  monthly_fee: number;
  status: 'active' | 'cancelled' | 'expired';
  notes?: string | null;
  full_name?: string;
  seat_number?: string;
}

export type AttendanceStatus = 'present' | 'absent' | 'late' | 'half_day' | 'leave';

export interface Attendance {
  id: number;
  student_id: number;
  seat_id?: number | null;
  date: string;
  check_in?: string | null;
  check_out?: string | null;
  duration_mins?: number | null;
  status: AttendanceStatus;
  notes?: string | null;
  full_name?: string;
}

export interface AttendanceReportRow {
  date: string;
  status: AttendanceStatus;
}

/** One row per active student for a given day (from GET /attendance). */
export interface AttendanceRow {
  student_id: number;
  full_name: string;
  student_code: string;
  seat_id: number | null;
  seat_number?: string | null;
  attendance_id: number | null;
  check_in: string | null;
  check_out: string | null;
  duration_mins: number | null;
  status: AttendanceStatus | null;
}

export interface LeaveRequest {
  id: number;
  student_id: number;
  from_date: string;
  to_date: string;
  reason?: string | null;
  status: 'pending' | 'approved' | 'rejected';
  reviewed_by?: number | null;
  reviewed_at?: string | null;
  created_at?: string;
  full_name?: string;
}

export type PaymentStatus = 'paid' | 'pending' | 'overdue' | 'refunded';
export type PaymentMethod = 'cash' | 'bank_transfer' | 'online' | 'cheque';

export interface Payment {
  id: number;
  student_id: number;
  admission_id?: number | null;
  amount: number;
  payment_date: string;
  payment_method: PaymentMethod;
  reference_no?: string | null;
  month_year: string;
  status: PaymentStatus;
  collected_by?: number | null;
  notes?: string | null;
  full_name?: string;
  student_code?: string;
}

export interface Book {
  id: number;
  isbn?: string | null;
  title: string;
  author?: string | null;
  publisher?: string | null;
  category?: string | null;
  total_copies: number;
  available_copies: number;
  shelf_location?: string | null;
}

export interface BookIssue {
  id: number;
  book_id: number;
  student_id: number;
  issue_date: string;
  due_date: string;
  return_date?: string | null;
  fine_amount: number;
  fine_paid: number;
  status: 'issued' | 'returned' | 'overdue' | 'lost';
  title?: string;
  full_name?: string;
  student_code?: string;
}

export type NoticeType = 'general' | 'urgent' | 'fee' | 'holiday' | 'event';
export type NoticeTarget = 'all' | 'active' | 'shift_morning' | 'shift_evening';

export interface Notice {
  id: number;
  title: string;
  body: string;
  type: NoticeType;
  target: NoticeTarget;
  published: number;
  expires_at?: string | null;
  created_at?: string;
}

export interface LibraryConfig {
  id?: number;
  library_name: string;
  total_seats: number;
  open_time: string;
  close_time: string;
  monthly_fee: number;
  address?: string | null;
  contact?: string | null;
}

export interface DashboardStats {
  totalSeats: number;
  availableSeats: number;
  activeStudents: number;
  presentToday: number;
  revenueThisMonth: number;
  overdueFees: number;
}

export interface SectionOccupancy {
  section: string;
  total: number;
  occupied: number;
}

export interface AttendanceDayPoint {
  date: string;
  present: number;
  absent: number;
  late: number;
}

export interface DashboardData {
  stats: DashboardStats;
  sectionRows: SectionOccupancy[];
  attendance7: AttendanceDayPoint[];
  notices: Notice[];
}

export interface Paginated<T> {
  rows: T[];
  total: number;
  page: number;
  limit: number;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}
