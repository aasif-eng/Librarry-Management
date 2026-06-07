'use client';

import * as React from 'react';
import { useParams } from 'next/navigation';
import { Mail, Phone, MapPin, CreditCard, GraduationCap } from 'lucide-react';
import api from '@/lib/api';
import { currentMonth, formatCurrency, formatDate, getErrorMessage } from '@/lib/utils';
import { PageHeader } from '@/components/shared/PageHeader';
import { StudentBadge } from '@/components/students/StudentBadge';
import { MonthlyCalendar } from '@/components/attendance/MonthlyCalendar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Input } from '@/components/ui/input';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import type {
  Admission,
  AttendanceReportRow,
  BookIssue,
  Payment,
  Student,
} from '@/types';

export default function StudentDetailPage() {
  const params = useParams<{ id: string }>();
  const id = params.id;

  const [student, setStudent] = React.useState<Student | null>(null);
  const [admissions, setAdmissions] = React.useState<Admission[]>([]);
  const [payments, setPayments] = React.useState<Payment[]>([]);
  const [issues, setIssues] = React.useState<BookIssue[]>([]);
  const [report, setReport] = React.useState<AttendanceReportRow[]>([]);
  const [month, setMonth] = React.useState(currentMonth());
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    let active = true;
    setLoading(true);
    Promise.all([
      api.get(`/students/${id}`),
      api.get('/admissions', { params: { student_id: id } }),
      api.get('/payments', { params: { student_id: id } }),
      api.get('/books/issues', { params: { student_id: id } }),
    ])
      .then(([s, a, p, b]) => {
        if (!active) return;
        setStudent(s.data.data);
        setAdmissions(a.data.data);
        setPayments(p.data.data);
        setIssues(b.data.data);
      })
      .catch((err) => {
        import('sonner').then(({ toast }) => toast.error(getErrorMessage(err, 'Failed to load student')));
      })
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [id]);

  React.useEffect(() => {
    api
      .get(`/attendance/report/${id}`, { params: { month } })
      .then((res) => setReport(res.data.data))
      .catch(() => setReport([]));
  }, [id, month]);

  if (loading || !student) {
    return (
      <div>
        <PageHeader title="Student Profile" />
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          <Skeleton className="h-72 w-full" />
          <Skeleton className="h-72 w-full lg:col-span-2" />
        </div>
      </div>
    );
  }

  const presentCount = report.filter((r) => r.status === 'present').length;
  const absentCount = report.filter((r) => r.status === 'absent').length;
  const lateCount = report.filter((r) => r.status === 'late').length;

  const initials = student.full_name
    .split(' ')
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  return (
    <div>
      <PageHeader title={student.full_name} description={student.student_id} />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-1">
          <CardContent className="flex flex-col items-center p-6 text-center">
            <Avatar className="h-20 w-20 text-xl">
              <AvatarFallback>{initials}</AvatarFallback>
            </Avatar>
            <h2 className="mt-3 text-lg font-semibold">{student.full_name}</h2>
            <p className="font-mono text-xs text-muted-foreground">{student.student_id}</p>
            <div className="mt-2">
              <StudentBadge status={student.status} />
            </div>
            <div className="mt-5 w-full space-y-3 text-left text-sm">
              <InfoRow icon={Mail} value={student.email} />
              <InfoRow icon={Phone} value={student.phone} />
              <InfoRow icon={CreditCard} value={student.cnic} />
              <InfoRow icon={GraduationCap} value={student.institution} />
              <InfoRow icon={MapPin} value={student.address} />
            </div>
          </CardContent>
        </Card>

        <div className="lg:col-span-2">
          <Tabs defaultValue="overview">
            <TabsList>
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="attendance">Attendance</TabsTrigger>
              <TabsTrigger value="payments">Payments</TabsTrigger>
              <TabsTrigger value="books">Books Issued</TabsTrigger>
            </TabsList>

            <TabsContent value="overview">
              <Card>
                <CardHeader>
                  <CardTitle>Admissions</CardTitle>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Seat</TableHead>
                        <TableHead>Shift</TableHead>
                        <TableHead>From</TableHead>
                        <TableHead>To</TableHead>
                        <TableHead>Fee</TableHead>
                        <TableHead>Status</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {admissions.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={6} className="h-20 text-center text-sm text-muted-foreground">
                            No admissions.
                          </TableCell>
                        </TableRow>
                      ) : (
                        admissions.map((a) => (
                          <TableRow key={a.id}>
                            <TableCell>{a.seat_number}</TableCell>
                            <TableCell className="capitalize">{a.shift.replace('_', ' ')}</TableCell>
                            <TableCell>{formatDate(a.admission_date)}</TableCell>
                            <TableCell>{formatDate(a.expiry_date)}</TableCell>
                            <TableCell>{formatCurrency(a.monthly_fee)}</TableCell>
                            <TableCell>
                              <Badge variant={a.status === 'active' ? 'success' : 'secondary'} className="capitalize">
                                {a.status}
                              </Badge>
                            </TableCell>
                          </TableRow>
                        ))
                      )}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="attendance">
              <Card>
                <CardHeader className="flex-row items-center justify-between space-y-0">
                  <CardTitle>Monthly Attendance</CardTitle>
                  <Input
                    type="month"
                    value={month}
                    onChange={(e) => setMonth(e.target.value)}
                    className="w-40"
                  />
                </CardHeader>
                <CardContent>
                  <div className="mb-4 grid grid-cols-3 gap-3">
                    <SummaryStat label="Present" value={presentCount} className="text-emerald-600" />
                    <SummaryStat label="Absent" value={absentCount} className="text-red-600" />
                    <SummaryStat label="Late" value={lateCount} className="text-amber-600" />
                  </div>
                  <MonthlyCalendar month={month} rows={report} />
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="payments">
              <Card>
                <CardHeader>
                  <CardTitle>Payment History</CardTitle>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Month</TableHead>
                        <TableHead>Amount</TableHead>
                        <TableHead>Method</TableHead>
                        <TableHead>Status</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {payments.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={4} className="h-20 text-center text-sm text-muted-foreground">
                            No payments.
                          </TableCell>
                        </TableRow>
                      ) : (
                        payments.map((p) => (
                          <TableRow key={p.id}>
                            <TableCell>{p.month_year}</TableCell>
                            <TableCell>{formatCurrency(p.amount)}</TableCell>
                            <TableCell className="capitalize">{p.payment_method.replace('_', ' ')}</TableCell>
                            <TableCell className="capitalize">{p.status}</TableCell>
                          </TableRow>
                        ))
                      )}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="books">
              <Card>
                <CardHeader>
                  <CardTitle>Books Issued</CardTitle>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Title</TableHead>
                        <TableHead>Issued</TableHead>
                        <TableHead>Due</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Fine</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {issues.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={5} className="h-20 text-center text-sm text-muted-foreground">
                            No books issued.
                          </TableCell>
                        </TableRow>
                      ) : (
                        issues.map((b) => (
                          <TableRow key={b.id}>
                            <TableCell>{b.title}</TableCell>
                            <TableCell>{formatDate(b.issue_date)}</TableCell>
                            <TableCell>{formatDate(b.due_date)}</TableCell>
                            <TableCell className="capitalize">{b.status}</TableCell>
                            <TableCell>{formatCurrency(b.fine_amount)}</TableCell>
                          </TableRow>
                        ))
                      )}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}

function InfoRow({ icon: Icon, value }: { icon: typeof Mail; value?: string | null }) {
  return (
    <div className="flex items-center gap-2 text-muted-foreground">
      <Icon className="h-4 w-4 shrink-0" />
      <span className="break-all text-foreground">{value || '—'}</span>
    </div>
  );
}

function SummaryStat({ label, value, className }: { label: string; value: number; className?: string }) {
  return (
    <div className="rounded-lg border p-3 text-center">
      <p className={`text-2xl font-bold ${className || ''}`}>{value}</p>
      <p className="text-xs text-muted-foreground">{label}</p>
    </div>
  );
}
