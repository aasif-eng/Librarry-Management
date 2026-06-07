'use client';

import * as React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { toast } from 'sonner';
import api from '@/lib/api';
import { currentMonth, getErrorMessage } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import type { Student } from '@/types';

const schema = z.object({
  student_id: z.coerce.number().int().positive('Select a student'),
  amount: z.coerce.number().positive('Amount must be greater than 0'),
  month_year: z.string().regex(/^\d{4}-\d{2}$/, 'Use YYYY-MM'),
  payment_method: z.enum(['cash', 'bank_transfer', 'online', 'cheque']),
  status: z.enum(['paid', 'pending', 'overdue', 'refunded']),
  reference_no: z.string().optional(),
  notes: z.string().optional(),
});

type PaymentFormValues = z.infer<typeof schema>;

interface PaymentFormProps {
  onDone: () => void;
  onCancel: () => void;
}

export function PaymentForm({ onDone, onCancel }: PaymentFormProps) {
  const [students, setStudents] = React.useState<Student[]>([]);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<PaymentFormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      month_year: currentMonth(),
      payment_method: 'cash',
      status: 'paid',
    },
  });

  React.useEffect(() => {
    api
      .get('/students', { params: { status: 'active', limit: 100 } })
      .then((res) => setStudents(res.data.data.rows))
      .catch((err) => toast.error(getErrorMessage(err, 'Failed to load students')));
  }, []);

  async function onSubmit(values: PaymentFormValues) {
    try {
      await api.post('/payments', values);
      toast.success('Payment recorded');
      onDone();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to record payment'));
    }
  }

  const studentId = watch('student_id');
  const method = watch('payment_method');
  const status = watch('status');

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="space-y-1.5">
        <Label>Student</Label>
        <Select
          value={studentId ? String(studentId) : ''}
          onValueChange={(v) => setValue('student_id', Number(v), { shouldValidate: true })}
        >
          <SelectTrigger>
            <SelectValue placeholder="Select a student" />
          </SelectTrigger>
          <SelectContent>
            {students.map((s) => (
              <SelectItem key={s.id} value={String(s.id)}>
                {s.full_name} ({s.student_id})
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {errors.student_id && <p className="text-xs text-destructive">{errors.student_id.message}</p>}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label>Amount (₨)</Label>
          <Input type="number" step="0.01" {...register('amount')} />
          {errors.amount && <p className="text-xs text-destructive">{errors.amount.message}</p>}
        </div>
        <div className="space-y-1.5">
          <Label>Month</Label>
          <Input type="month" {...register('month_year')} />
          {errors.month_year && <p className="text-xs text-destructive">{errors.month_year.message}</p>}
        </div>
        <div className="space-y-1.5">
          <Label>Method</Label>
          <Select value={method} onValueChange={(v) => setValue('payment_method', v as PaymentFormValues['payment_method'])}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="cash">Cash</SelectItem>
              <SelectItem value="bank_transfer">Bank Transfer</SelectItem>
              <SelectItem value="online">Online</SelectItem>
              <SelectItem value="cheque">Cheque</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label>Status</Label>
          <Select value={status} onValueChange={(v) => setValue('status', v as PaymentFormValues['status'])}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="paid">Paid</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="overdue">Overdue</SelectItem>
              <SelectItem value="refunded">Refunded</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="space-y-1.5">
        <Label>Reference No.</Label>
        <Input {...register('reference_no')} placeholder="Optional" />
      </div>
      <div className="space-y-1.5">
        <Label>Notes</Label>
        <Textarea {...register('notes')} rows={2} placeholder="Optional" />
      </div>

      <div className="flex justify-end gap-2 pt-2">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Saving…' : 'Record Payment'}
        </Button>
      </div>
    </form>
  );
}

export default PaymentForm;
