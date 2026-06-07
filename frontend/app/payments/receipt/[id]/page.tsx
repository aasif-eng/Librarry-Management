'use client';

import * as React from 'react';
import { useParams } from 'next/navigation';
import { Printer } from 'lucide-react';
import api from '@/lib/api';
import { formatCurrency, formatDateTime, getErrorMessage } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import type { Payment } from '@/types';

export default function ReceiptPage() {
  const params = useParams<{ id: string }>();
  const [payment, setPayment] = React.useState<Payment | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    api
      .get(`/payments/receipt/${params.id}`)
      .then((res) => setPayment(res.data.data))
      .catch((err) => setError(getErrorMessage(err, 'Receipt not found')))
      .finally(() => setLoading(false));
  }, [params.id]);

  if (loading) {
    return (
      <div className="mx-auto max-w-lg p-8">
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

  if (error || !payment) {
    return <div className="p-8 text-center text-destructive">{error || 'Receipt not found'}</div>;
  }

  return (
    <div className="min-h-screen bg-slate-100 p-4 sm:p-8">
      <div className="mx-auto max-w-lg">
        <div className="no-print mb-4 flex justify-end">
          <Button onClick={() => window.print()}>
            <Printer className="mr-1 h-4 w-4" /> Print Receipt
          </Button>
        </div>

        <div className="rounded-xl border bg-white p-8 shadow-sm">
          <div className="flex items-center justify-between border-b pb-4">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-indigo-600 text-xl text-white">
                📚
              </div>
              <div>
                <h1 className="text-lg font-bold">Library Management</h1>
                <p className="text-xs text-muted-foreground">Payment Receipt</p>
              </div>
            </div>
            <div className="text-right text-xs text-muted-foreground">
              <p>Receipt #{payment.id}</p>
              <p>{formatDateTime(payment.payment_date)}</p>
            </div>
          </div>

          <div className="space-y-3 py-6 text-sm">
            <Row label="Student" value={payment.full_name || '—'} />
            <Row label="Student ID" value={payment.student_code || '—'} />
            <Row label="Month" value={payment.month_year} />
            <Row label="Payment Method" value={payment.payment_method.replace('_', ' ')} />
            <Row label="Reference No." value={payment.reference_no || '—'} />
            <Row label="Status" value={payment.status} />
          </div>

          <div className="flex items-center justify-between border-t pt-4">
            <span className="text-sm font-medium text-muted-foreground">Amount Paid</span>
            <span className="text-2xl font-bold text-indigo-600">{formatCurrency(payment.amount)}</span>
          </div>

          <p className="mt-6 text-center text-xs text-muted-foreground">
            This is a computer-generated receipt and does not require a signature.
          </p>
        </div>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-medium capitalize text-foreground">{value}</span>
    </div>
  );
}
