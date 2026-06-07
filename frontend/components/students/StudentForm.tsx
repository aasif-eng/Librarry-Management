'use client';

import * as React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { toast } from 'sonner';
import api from '@/lib/api';
import { getErrorMessage } from '@/lib/utils';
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

const emptyToUndefined = (v: unknown) => (v === '' ? undefined : v);

export const studentSchema = z.object({
  full_name: z.string().min(2, 'Full name is required'),
  email: z.preprocess(emptyToUndefined, z.string().email('Invalid email').optional()),
  phone: z.string().optional(),
  cnic: z.string().optional(),
  date_of_birth: z.string().optional(),
  gender: z.preprocess(emptyToUndefined, z.enum(['male', 'female', 'other']).optional()),
  address: z.string().optional(),
  guardian_name: z.string().optional(),
  guardian_phone: z.string().optional(),
  education_level: z.string().optional(),
  institution: z.string().optional(),
  purpose: z.string().optional(),
  status: z.enum(['active', 'suspended', 'expired', 'pending']),
});

export type StudentFormValues = z.infer<typeof studentSchema>;

interface StudentFormProps {
  initial?: Partial<Student>;
  studentId?: number;
  onSuccess: (student: Student) => void;
  onCancel?: () => void;
}

function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <Label>{label}</Label>
      {children}
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  );
}

export function StudentForm({ initial, studentId, onSuccess, onCancel }: StudentFormProps) {
  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<StudentFormValues>({
    resolver: zodResolver(studentSchema),
    defaultValues: {
      full_name: initial?.full_name || '',
      email: initial?.email || '',
      phone: initial?.phone || '',
      cnic: initial?.cnic || '',
      date_of_birth: initial?.date_of_birth ? initial.date_of_birth.slice(0, 10) : '',
      gender: initial?.gender || undefined,
      address: initial?.address || '',
      guardian_name: initial?.guardian_name || '',
      guardian_phone: initial?.guardian_phone || '',
      education_level: initial?.education_level || '',
      institution: initial?.institution || '',
      purpose: initial?.purpose || '',
      status: initial?.status || 'active',
    },
  });

  async function onSubmit(values: StudentFormValues) {
    try {
      const res = studentId
        ? await api.put(`/students/${studentId}`, values)
        : await api.post('/students', values);
      toast.success(studentId ? 'Student updated' : 'Student created');
      onSuccess(res.data.data as Student);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to save student'));
    }
  }

  const gender = watch('gender');
  const status = watch('status');

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="Full Name" error={errors.full_name?.message}>
          <Input {...register('full_name')} placeholder="John Doe" />
        </Field>
        <Field label="Email" error={errors.email?.message}>
          <Input {...register('email')} placeholder="john@example.com" />
        </Field>
        <Field label="Phone" error={errors.phone?.message}>
          <Input {...register('phone')} placeholder="+92-300-0000000" />
        </Field>
        <Field label="CNIC" error={errors.cnic?.message}>
          <Input {...register('cnic')} placeholder="00000-0000000-0" />
        </Field>
        <Field label="Date of Birth" error={errors.date_of_birth?.message}>
          <Input type="date" {...register('date_of_birth')} />
        </Field>
        <Field label="Gender">
          <Select value={gender || ''} onValueChange={(v) => setValue('gender', v as StudentFormValues['gender'])}>
            <SelectTrigger>
              <SelectValue placeholder="Select gender" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="male">Male</SelectItem>
              <SelectItem value="female">Female</SelectItem>
              <SelectItem value="other">Other</SelectItem>
            </SelectContent>
          </Select>
        </Field>
        <Field label="Guardian Name">
          <Input {...register('guardian_name')} />
        </Field>
        <Field label="Guardian Phone">
          <Input {...register('guardian_phone')} />
        </Field>
        <Field label="Education Level">
          <Input {...register('education_level')} placeholder="Undergraduate" />
        </Field>
        <Field label="Institution">
          <Input {...register('institution')} placeholder="City College" />
        </Field>
        <Field label="Status">
          <Select value={status} onValueChange={(v) => setValue('status', v as StudentFormValues['status'])}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="active">Active</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="suspended">Suspended</SelectItem>
              <SelectItem value="expired">Expired</SelectItem>
            </SelectContent>
          </Select>
        </Field>
        <Field label="Purpose">
          <Input {...register('purpose')} placeholder="Study / Research" />
        </Field>
      </div>
      <Field label="Address">
        <Textarea {...register('address')} rows={2} />
      </Field>

      <div className="flex justify-end gap-2 pt-2">
        {onCancel && (
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancel
          </Button>
        )}
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Saving…' : studentId ? 'Update Student' : 'Create Student'}
        </Button>
      </div>
    </form>
  );
}

export default StudentForm;
