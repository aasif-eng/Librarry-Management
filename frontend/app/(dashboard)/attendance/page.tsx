'use client';

import * as React from 'react';
import { CheckSquare, Download } from 'lucide-react';
import { useAttendance } from '@/hooks/useAttendance';
import { formatTime, todayISO } from '@/lib/utils';
import { PageHeader } from '@/components/shared/PageHeader';
import { AttendanceTable } from '@/components/attendance/AttendanceTable';
import { BulkMarkDialog } from '@/components/attendance/BulkMarkDialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';

export default function AttendancePage() {
  const [date, setDate] = React.useState(todayISO());
  const { attendance, loading, refetch } = useAttendance(date);
  const [bulkOpen, setBulkOpen] = React.useState(false);

  const present = attendance.filter((r) => r.status === 'present').length;
  const absent = attendance.filter((r) => r.status === 'absent').length;
  const late = attendance.filter((r) => r.status === 'late').length;

  function exportCsv() {
    const header = ['Student ID', 'Name', 'Seat', 'Check In', 'Check Out', 'Duration (min)', 'Status'];
    const lines = attendance.map((r) =>
      [
        r.student_code,
        r.full_name,
        r.seat_number || '',
        r.check_in ? formatTime(r.check_in) : '',
        r.check_out ? formatTime(r.check_out) : '',
        r.duration_mins ?? '',
        r.status || 'not marked',
      ]
        .map((v) => `"${String(v).replace(/"/g, '""')}"`)
        .join(',')
    );
    const csv = [header.join(','), ...lines].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `attendance-${date}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div>
      <PageHeader
        title="Daily Attendance"
        actions={
          <>
            <Button variant="outline" onClick={exportCsv} disabled={attendance.length === 0}>
              <Download className="mr-1 h-4 w-4" /> Export CSV
            </Button>
            <Button onClick={() => setBulkOpen(true)}>
              <CheckSquare className="mr-1 h-4 w-4" /> Bulk Mark
            </Button>
          </>
        }
      />

      <Card className="mb-4">
        <CardContent className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2">
            <label className="text-sm font-medium">Date</label>
            <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="w-44" />
          </div>
          <div className="flex flex-wrap gap-2">
            <Chip label="Present" value={present} className="bg-emerald-100 text-emerald-700" />
            <Chip label="Absent" value={absent} className="bg-red-100 text-red-700" />
            <Chip label="Late" value={late} className="bg-amber-100 text-amber-700" />
          </div>
        </CardContent>
      </Card>

      {loading ? (
        <Skeleton className="h-96 w-full" />
      ) : (
        <AttendanceTable rows={attendance} date={date} onChanged={refetch} />
      )}

      <BulkMarkDialog open={bulkOpen} onOpenChange={setBulkOpen} date={date} onDone={refetch} />
    </div>
  );
}

function Chip({ label, value, className }: { label: string; value: number; className: string }) {
  return (
    <span className={`rounded-full px-3 py-1 text-sm font-medium ${className}`}>
      {label}: {value}
    </span>
  );
}
