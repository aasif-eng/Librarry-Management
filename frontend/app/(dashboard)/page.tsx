'use client';

import Link from 'next/link';
import { Armchair, CheckCircle2, GraduationCap, UserCheck, Wallet, AlertTriangle } from 'lucide-react';
import { useDashboard } from '@/hooks/useDashboard';
import { PageHeader } from '@/components/shared/PageHeader';
import { StatCard } from '@/components/dashboard/StatCard';
import { OccupancyChart } from '@/components/dashboard/OccupancyChart';
import { AttendanceChart } from '@/components/dashboard/AttendanceChart';
import { SectionBars } from '@/components/dashboard/SectionBars';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { formatCurrency, formatDate } from '@/lib/utils';

export default function DashboardPage() {
  const { data, loading } = useDashboard();

  const quickActions = (
    <>
      <Button asChild>
        <Link href="/students/new">New Admission</Link>
      </Button>
      <Button asChild variant="outline">
        <Link href="/attendance">Mark Attendance</Link>
      </Button>
      <Button asChild variant="outline">
        <Link href="/payments">Record Payment</Link>
      </Button>
    </>
  );

  if (loading || !data) {
    return (
      <div>
        <PageHeader title="Dashboard" description="Overview of your library" actions={quickActions} />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-28 w-full" />
          ))}
        </div>
        <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
          <Skeleton className="h-80 w-full" />
          <Skeleton className="h-80 w-full" />
        </div>
      </div>
    );
  }

  const { stats, sectionRows, attendance7, notices } = data;

  return (
    <div>
      <PageHeader title="Dashboard" description="Overview of your library" actions={quickActions} />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard title="Total Seats" value={stats.totalSeats} icon={Armchair} />
        <StatCard
          title="Available Seats"
          value={stats.availableSeats}
          icon={CheckCircle2}
          iconClassName="bg-emerald-50 text-emerald-600"
        />
        <StatCard
          title="Active Students"
          value={stats.activeStudents}
          icon={GraduationCap}
          iconClassName="bg-violet-50 text-violet-600"
        />
        <StatCard
          title="Present Today"
          value={stats.presentToday}
          icon={UserCheck}
          iconClassName="bg-blue-50 text-blue-600"
        />
        <StatCard
          title="Revenue This Month"
          value={formatCurrency(stats.revenueThisMonth)}
          icon={Wallet}
          iconClassName="bg-emerald-50 text-emerald-600"
        />
        <StatCard
          title="Overdue Fees"
          value={stats.overdueFees}
          icon={AlertTriangle}
          iconClassName="bg-red-50 text-red-600"
        />
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
        <OccupancyChart occupied={stats.totalSeats - stats.availableSeats} available={stats.availableSeats} />
        <AttendanceChart data={attendance7} />
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
        <SectionBars sections={sectionRows} />
        <Card>
          <CardHeader>
            <CardTitle>Latest Notices</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {notices.length === 0 && (
              <p className="text-sm text-muted-foreground">No notices published yet.</p>
            )}
            {notices.map((n) => (
              <div key={n.id} className="flex items-start justify-between border-b pb-3 last:border-0 last:pb-0">
                <div>
                  <p className="font-medium text-foreground">{n.title}</p>
                  <p className="text-xs text-muted-foreground">{formatDate(n.created_at)}</p>
                </div>
                <Badge variant="outline" className="capitalize">
                  {n.type}
                </Badge>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
