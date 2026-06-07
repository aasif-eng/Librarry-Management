'use client';

import { Printer } from 'lucide-react';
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
import { formatCurrency, formatDate } from '@/lib/utils';
import type { Payment, PaymentStatus } from '@/types';

interface PaymentTableProps {
  payments: Payment[];
}

const STATUS_VARIANT: Record<PaymentStatus, 'success' | 'warning' | 'destructive' | 'secondary'> = {
  paid: 'success',
  pending: 'warning',
  overdue: 'destructive',
  refunded: 'secondary',
};

const METHOD_LABEL: Record<string, string> = {
  cash: 'Cash',
  bank_transfer: 'Bank Transfer',
  online: 'Online',
  cheque: 'Cheque',
};

export function PaymentTable({ payments }: PaymentTableProps) {
  return (
    <div className="rounded-lg border bg-card">
      <Table>
        <TableHeader className="bg-muted/40">
          <TableRow>
            <TableHead>Student</TableHead>
            <TableHead>Month</TableHead>
            <TableHead>Amount</TableHead>
            <TableHead>Method</TableHead>
            <TableHead>Date</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="text-right">Receipt</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {payments.length === 0 ? (
            <TableRow>
              <TableCell colSpan={7} className="h-32 text-center text-sm text-muted-foreground">
                No payments found.
              </TableCell>
            </TableRow>
          ) : (
            payments.map((p) => (
              <TableRow key={p.id}>
                <TableCell className="font-medium">{p.full_name}</TableCell>
                <TableCell>{p.month_year}</TableCell>
                <TableCell>{formatCurrency(p.amount)}</TableCell>
                <TableCell>{METHOD_LABEL[p.payment_method] || p.payment_method}</TableCell>
                <TableCell>{formatDate(p.payment_date)}</TableCell>
                <TableCell>
                  <Badge variant={STATUS_VARIANT[p.status]} className="capitalize">
                    {p.status}
                  </Badge>
                </TableCell>
                <TableCell className="text-right">
                  <Button asChild variant="ghost" size="sm">
                    <a href={`/payments/receipt/${p.id}`} target="_blank" rel="noreferrer">
                      <Printer className="mr-1 h-3.5 w-3.5" /> Print
                    </a>
                  </Button>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  );
}

export default PaymentTable;
