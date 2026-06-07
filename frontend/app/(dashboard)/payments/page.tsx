'use client';

import * as React from 'react';
import { Plus } from 'lucide-react';
import { toast } from 'sonner';
import api from '@/lib/api';
import { currentMonth, formatCurrency, getErrorMessage } from '@/lib/utils';
import { PageHeader } from '@/components/shared/PageHeader';
import { PaymentTable } from '@/components/payments/PaymentTable';
import { PaymentForm } from '@/components/payments/PaymentForm';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { StatCard } from '@/components/dashboard/StatCard';
import { Skeleton } from '@/components/ui/skeleton';
import { Wallet, Clock, AlertTriangle } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import type { Payment, PaymentStatus } from '@/types';

export default function PaymentsPage() {
  const [payments, setPayments] = React.useState<Payment[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [month, setMonth] = React.useState(currentMonth());
  const [status, setStatus] = React.useState<PaymentStatus | 'all'>('all');
  const [dialogOpen, setDialogOpen] = React.useState(false);

  const fetchPayments = React.useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/payments', {
        params: { month: month || undefined, status: status === 'all' ? undefined : status },
      });
      setPayments(res.data.data);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to load payments'));
    } finally {
      setLoading(false);
    }
  }, [month, status]);

  React.useEffect(() => {
    fetchPayments();
  }, [fetchPayments]);

  const collected = payments.filter((p) => p.status === 'paid').reduce((s, p) => s + Number(p.amount), 0);
  const pending = payments.filter((p) => p.status === 'pending').reduce((s, p) => s + Number(p.amount), 0);
  const overdue = payments.filter((p) => p.status === 'overdue').reduce((s, p) => s + Number(p.amount), 0);

  return (
    <div>
      <PageHeader
        title="Payments"
        actions={
          <Button onClick={() => setDialogOpen(true)}>
            <Plus className="mr-1 h-4 w-4" /> Record Payment
          </Button>
        }
      />

      <div className="mb-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard title="Collected" value={formatCurrency(collected)} icon={Wallet} iconClassName="bg-emerald-50 text-emerald-600" />
        <StatCard title="Pending" value={formatCurrency(pending)} icon={Clock} iconClassName="bg-amber-50 text-amber-600" />
        <StatCard title="Overdue" value={formatCurrency(overdue)} icon={AlertTriangle} iconClassName="bg-red-50 text-red-600" />
      </div>

      <Card className="mb-4">
        <CardContent className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-2">
            <label className="text-sm font-medium">Month</label>
            <Input type="month" value={month} onChange={(e) => setMonth(e.target.value)} className="w-44" />
          </div>
          <Select value={status} onValueChange={(v) => setStatus(v as PaymentStatus | 'all')}>
            <SelectTrigger className="w-full sm:w-44">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Statuses</SelectItem>
              <SelectItem value="paid">Paid</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="overdue">Overdue</SelectItem>
              <SelectItem value="refunded">Refunded</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="ghost" className="sm:ml-auto" onClick={() => { setMonth(''); setStatus('all'); }}>
            Clear filters
          </Button>
        </CardContent>
      </Card>

      {loading ? <Skeleton className="h-96 w-full" /> : <PaymentTable payments={payments} />}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Record Payment</DialogTitle>
          </DialogHeader>
          <PaymentForm
            onCancel={() => setDialogOpen(false)}
            onDone={() => {
              setDialogOpen(false);
              fetchPayments();
            }}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}
