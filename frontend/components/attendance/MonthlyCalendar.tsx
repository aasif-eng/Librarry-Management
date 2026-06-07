'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';
import type { AttendanceReportRow, AttendanceStatus } from '@/types';

interface MonthlyCalendarProps {
  /** Month in YYYY-MM format */
  month: string;
  rows: AttendanceReportRow[];
}

const STATUS_COLOR: Record<AttendanceStatus, string> = {
  present: 'bg-emerald-500 text-white',
  absent: 'bg-red-500 text-white',
  late: 'bg-amber-500 text-white',
  half_day: 'bg-indigo-400 text-white',
  leave: 'bg-slate-400 text-white',
};

const WEEKDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

export function MonthlyCalendar({ month, rows }: MonthlyCalendarProps) {
  const statusByDay = React.useMemo(() => {
    const map = new Map<number, AttendanceStatus>();
    rows.forEach((r) => {
      const day = new Date(r.date).getDate();
      map.set(day, r.status);
    });
    return map;
  }, [rows]);

  const [year, mon] = month.split('-').map(Number);
  const firstDay = new Date(year, mon - 1, 1).getDay();
  const daysInMonth = new Date(year, mon, 0).getDate();

  const cells: (number | null)[] = [];
  for (let i = 0; i < firstDay; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);

  return (
    <div>
      <div className="mb-2 grid grid-cols-7 gap-1.5">
        {WEEKDAYS.map((w) => (
          <div key={w} className="text-center text-xs font-medium text-muted-foreground">
            {w}
          </div>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-1.5">
        {cells.map((day, idx) => {
          if (day === null) return <div key={`empty-${idx}`} />;
          const status = statusByDay.get(day);
          return (
            <div
              key={day}
              className={cn(
                'flex aspect-square items-center justify-center rounded-md text-sm font-medium',
                status ? STATUS_COLOR[status] : 'bg-muted text-muted-foreground'
              )}
              title={status ? `${day}: ${status}` : `${day}: no record`}
            >
              {day}
            </div>
          );
        })}
      </div>
      <div className="mt-4 flex flex-wrap gap-3 text-xs">
        <LegendDot className="bg-emerald-500" label="Present" />
        <LegendDot className="bg-red-500" label="Absent" />
        <LegendDot className="bg-amber-500" label="Late" />
        <LegendDot className="bg-indigo-400" label="Half day" />
        <LegendDot className="bg-slate-400" label="Leave" />
      </div>
    </div>
  );
}

function LegendDot({ className, label }: { className: string; label: string }) {
  return (
    <div className="flex items-center gap-1.5">
      <span className={cn('h-3 w-3 rounded-sm', className)} />
      <span className="text-muted-foreground">{label}</span>
    </div>
  );
}

export default MonthlyCalendar;
