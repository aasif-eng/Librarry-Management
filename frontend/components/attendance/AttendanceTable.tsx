'use client';

import * as React from 'react';
import { LogIn, LogOut } from 'lucide-react';
import { toast } from 'sonner';
import api from '@/lib/api';
import { formatTime, getErrorMessage } from '@/lib/utils';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import type { AttendanceRow, AttendanceStatus } from '@/types';

interface AttendanceTableProps {
  rows: AttendanceRow[];
  date: string;
  onChanged: () => void;
}

const STATUS_VARIANT: Record<AttendanceStatus, 'success' | 'destructive' | 'warning' | 'info' | 'secondary'> = {
  present: 'success',
  absent: 'destructive',
  late: 'warning',
  half_day: 'info',
  leave: 'secondary',
};

function StatusCell({ status }: { status: AttendanceStatus | null }) {
  if (!status) return <span className="text-xs text-muted-foreground">Not marked</span>;
  return <Badge variant={STATUS_VARIANT[status]} className="capitalize">{status.replace('_', ' ')}</Badge>;
}

export function AttendanceTable({ rows, date, onChanged }: AttendanceTableProps) {
  const [busy, setBusy] = React.useState<number | null>(null);

  async function handleCheckIn(row: AttendanceRow) {
    setBusy(row.student_id);
    try {
      await api.post('/attendance/checkin', { student_id: row.student_id, seat_id: row.seat_id });
      toast.success(`${row.full_name} checked in`);
      onChanged();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Check-in failed'));
    } finally {
      setBusy(null);
    }
  }

  async function handleCheckOut(row: AttendanceRow) {
    if (!row.attendance_id) return;
    setBusy(row.student_id);
    try {
      await api.put(`/attendance/${row.attendance_id}/checkout`);
      toast.success(`${row.full_name} checked out`);
      onChanged();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Check-out failed'));
    } finally {
      setBusy(null);
    }
  }

  const isToday = date === new Date().toISOString().slice(0, 10);

  return (
    <div className="rounded-lg border bg-card">
      <Table>
        <TableHeader className="bg-muted/40">
          <TableRow>
            <TableHead>Student</TableHead>
            <TableHead>Seat</TableHead>
            <TableHead>Check-In</TableHead>
            <TableHead>Check-Out</TableHead>
            <TableHead>Duration</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.length === 0 ? (
            <TableRow>
              <TableCell colSpan={7} className="h-32 text-center text-sm text-muted-foreground">
                No active students for this date.
              </TableCell>
            </TableRow>
          ) : (
            rows.map((row) => {
              const checkedIn = !!row.check_in;
              const checkedOut = !!row.check_out;
              return (
                <TableRow key={row.student_id}>
                  <TableCell>
                    <div className="font-medium">{row.full_name}</div>
                    <div className="font-mono text-xs text-muted-foreground">{row.student_code}</div>
                  </TableCell>
                  <TableCell>{row.seat_number || '—'}</TableCell>
                  <TableCell>{row.check_in ? formatTime(row.check_in) : '—'}</TableCell>
                  <TableCell>{row.check_out ? formatTime(row.check_out) : '—'}</TableCell>
                  <TableCell>{row.duration_mins != null ? `${row.duration_mins} min` : '—'}</TableCell>
                  <TableCell>
                    <StatusCell status={row.status} />
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={!isToday || checkedIn || busy === row.student_id}
                        onClick={() => handleCheckIn(row)}
                      >
                        <LogIn className="mr-1 h-3.5 w-3.5" /> In
                      </Button>
                      <Button
                        size="sm"
                        disabled={!isToday || !checkedIn || checkedOut || busy === row.student_id}
                        onClick={() => handleCheckOut(row)}
                      >
                        <LogOut className="mr-1 h-3.5 w-3.5" /> Out
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              );
            })
          )}
        </TableBody>
      </Table>
    </div>
  );
}

export default AttendanceTable;
