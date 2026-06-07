'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { ArrowLeft, ArrowRight, Check } from 'lucide-react';
import api from '@/lib/api';
import { useSeats } from '@/hooks/useSeats';
import { currentMonth, formatCurrency, getErrorMessage, todayISO } from '@/lib/utils';
import { PageHeader } from '@/components/shared/PageHeader';
import { SeatGrid } from '@/components/seats/SeatGrid';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import type { Shift } from '@/types';

const STEPS = ['personal', 'academic', 'admission', 'review'] as const;
type Step = (typeof STEPS)[number];

const SHIFT_TIMES: Record<Shift, { start: string; end: string }> = {
  morning: { start: '08:00', end: '12:00' },
  afternoon: { start: '12:00', end: '16:00' },
  evening: { start: '16:00', end: '20:00' },
  full_day: { start: '08:00', end: '20:00' },
};

interface FormState {
  full_name: string;
  email: string;
  phone: string;
  cnic: string;
  date_of_birth: string;
  gender: '' | 'male' | 'female' | 'other';
  education_level: string;
  institution: string;
  purpose: string;
  guardian_name: string;
  guardian_phone: string;
  address: string;
  seat_id: number | null;
  shift: Shift;
  admission_date: string;
  expiry_date: string;
  monthly_fee: string;
  notes: string;
}

function oneYearLater(): string {
  const d = new Date();
  d.setFullYear(d.getFullYear() + 1);
  return d.toISOString().slice(0, 10);
}

export default function NewAdmissionPage() {
  const router = useRouter();
  const { seats, loading: seatsLoading } = useSeats();
  const [step, setStep] = React.useState<Step>('personal');
  const [submitting, setSubmitting] = React.useState(false);

  const [form, setForm] = React.useState<FormState>({
    full_name: '',
    email: '',
    phone: '',
    cnic: '',
    date_of_birth: '',
    gender: '',
    education_level: '',
    institution: '',
    purpose: '',
    guardian_name: '',
    guardian_phone: '',
    address: '',
    seat_id: null,
    shift: 'full_day',
    admission_date: todayISO(),
    expiry_date: oneYearLater(),
    monthly_fee: '1500',
    notes: '',
  });

  function update<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  const stepIndex = STEPS.indexOf(step);
  const selectedSeat = seats.find((s) => s.id === form.seat_id) || null;

  function validateStep(s: Step): boolean {
    if (s === 'personal') {
      if (form.full_name.trim().length < 2) {
        toast.error('Full name is required');
        return false;
      }
      if (form.email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(form.email)) {
        toast.error('Invalid email');
        return false;
      }
    }
    if (s === 'admission') {
      if (!form.seat_id) {
        toast.error('Please select a seat');
        return false;
      }
      if (!form.admission_date || !form.expiry_date) {
        toast.error('Admission and expiry dates are required');
        return false;
      }
      if (new Date(form.expiry_date) <= new Date(form.admission_date)) {
        toast.error('Expiry date must be after admission date');
        return false;
      }
    }
    return true;
  }

  function next() {
    if (!validateStep(step)) return;
    if (stepIndex < STEPS.length - 1) setStep(STEPS[stepIndex + 1]);
  }

  function prev() {
    if (stepIndex > 0) setStep(STEPS[stepIndex - 1]);
  }

  async function submit() {
    if (!validateStep('personal') || !validateStep('admission')) return;
    setSubmitting(true);
    try {
      const studentRes = await api.post('/students', {
        full_name: form.full_name,
        email: form.email || undefined,
        phone: form.phone || undefined,
        cnic: form.cnic || undefined,
        date_of_birth: form.date_of_birth || undefined,
        gender: form.gender || undefined,
        education_level: form.education_level || undefined,
        institution: form.institution || undefined,
        purpose: form.purpose || undefined,
        guardian_name: form.guardian_name || undefined,
        guardian_phone: form.guardian_phone || undefined,
        address: form.address || undefined,
        status: 'active',
      });
      const student = studentRes.data.data;

      const times = SHIFT_TIMES[form.shift];
      await api.post('/admissions', {
        student_id: student.id,
        seat_id: form.seat_id,
        admission_date: form.admission_date,
        expiry_date: form.expiry_date,
        shift: form.shift,
        shift_start: times.start,
        shift_end: times.end,
        monthly_fee: Number(form.monthly_fee) || 0,
        notes: form.notes || undefined,
      });

      toast.success('Admission created successfully');
      router.push(`/students/${student.id}`);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to create admission'));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
      <PageHeader title="New Admission" description="Register a student and assign a seat" />

      <Card>
        <CardContent className="p-6">
          <Tabs value={step} onValueChange={(v) => setStep(v as Step)}>
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="personal">1. Personal</TabsTrigger>
              <TabsTrigger value="academic">2. Academic</TabsTrigger>
              <TabsTrigger value="admission">3. Admission</TabsTrigger>
              <TabsTrigger value="review">4. Review</TabsTrigger>
            </TabsList>

            <TabsContent value="personal">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Group label="Full Name">
                  <Input value={form.full_name} onChange={(e) => update('full_name', e.target.value)} />
                </Group>
                <Group label="Email">
                  <Input value={form.email} onChange={(e) => update('email', e.target.value)} />
                </Group>
                <Group label="Phone">
                  <Input value={form.phone} onChange={(e) => update('phone', e.target.value)} />
                </Group>
                <Group label="CNIC">
                  <Input value={form.cnic} onChange={(e) => update('cnic', e.target.value)} />
                </Group>
                <Group label="Date of Birth">
                  <Input type="date" value={form.date_of_birth} onChange={(e) => update('date_of_birth', e.target.value)} />
                </Group>
                <Group label="Gender">
                  <Select value={form.gender} onValueChange={(v) => update('gender', v as FormState['gender'])}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select gender" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="male">Male</SelectItem>
                      <SelectItem value="female">Female</SelectItem>
                      <SelectItem value="other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </Group>
              </div>
            </TabsContent>

            <TabsContent value="academic">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Group label="Education Level">
                  <Input value={form.education_level} onChange={(e) => update('education_level', e.target.value)} />
                </Group>
                <Group label="Institution">
                  <Input value={form.institution} onChange={(e) => update('institution', e.target.value)} />
                </Group>
                <Group label="Guardian Name">
                  <Input value={form.guardian_name} onChange={(e) => update('guardian_name', e.target.value)} />
                </Group>
                <Group label="Guardian Phone">
                  <Input value={form.guardian_phone} onChange={(e) => update('guardian_phone', e.target.value)} />
                </Group>
                <Group label="Purpose">
                  <Input value={form.purpose} onChange={(e) => update('purpose', e.target.value)} placeholder="Study / Research" />
                </Group>
                <Group label="Address" className="sm:col-span-2">
                  <Textarea value={form.address} onChange={(e) => update('address', e.target.value)} rows={2} />
                </Group>
              </div>
            </TabsContent>

            <TabsContent value="admission">
              <div className="space-y-5">
                <div>
                  <Label className="mb-2 block">Select a Seat (available only)</Label>
                  {seatsLoading ? (
                    <Skeleton className="h-40 w-full" />
                  ) : (
                    <div className="rounded-lg border p-4">
                      <SeatGrid
                        seats={seats}
                        selectedSeatId={form.seat_id}
                        selectableOnlyAvailable
                        onSeatClick={(seat) => update('seat_id', seat.id)}
                      />
                    </div>
                  )}
                  {selectedSeat && (
                    <p className="mt-2 text-sm text-muted-foreground">
                      Selected: <span className="font-medium text-foreground">{selectedSeat.seat_number}</span> ({selectedSeat.section})
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <Group label="Shift">
                    <Select value={form.shift} onValueChange={(v) => update('shift', v as Shift)}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="morning">Morning (08:00–12:00)</SelectItem>
                        <SelectItem value="afternoon">Afternoon (12:00–16:00)</SelectItem>
                        <SelectItem value="evening">Evening (16:00–20:00)</SelectItem>
                        <SelectItem value="full_day">Full Day (08:00–20:00)</SelectItem>
                      </SelectContent>
                    </Select>
                  </Group>
                  <Group label="Monthly Fee (₨)">
                    <Input type="number" value={form.monthly_fee} onChange={(e) => update('monthly_fee', e.target.value)} />
                  </Group>
                  <Group label="Admission Date">
                    <Input type="date" value={form.admission_date} onChange={(e) => update('admission_date', e.target.value)} />
                  </Group>
                  <Group label="Expiry Date">
                    <Input type="date" value={form.expiry_date} onChange={(e) => update('expiry_date', e.target.value)} />
                  </Group>
                  <Group label="Notes" className="sm:col-span-2">
                    <Textarea value={form.notes} onChange={(e) => update('notes', e.target.value)} rows={2} />
                  </Group>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="review">
              <div className="space-y-4">
                <ReviewSection
                  title="Personal"
                  items={[
                    ['Name', form.full_name],
                    ['Email', form.email || '—'],
                    ['Phone', form.phone || '—'],
                    ['CNIC', form.cnic || '—'],
                    ['Gender', form.gender || '—'],
                  ]}
                />
                <ReviewSection
                  title="Academic"
                  items={[
                    ['Education', form.education_level || '—'],
                    ['Institution', form.institution || '—'],
                    ['Purpose', form.purpose || '—'],
                  ]}
                />
                <ReviewSection
                  title="Admission"
                  items={[
                    ['Seat', selectedSeat ? `${selectedSeat.seat_number} (${selectedSeat.section})` : '—'],
                    ['Shift', form.shift],
                    ['Admission Date', form.admission_date],
                    ['Expiry Date', form.expiry_date],
                    ['Monthly Fee', formatCurrency(form.monthly_fee)],
                  ]}
                />
              </div>
            </TabsContent>
          </Tabs>

          <div className="mt-6 flex justify-between border-t pt-4">
            <Button variant="outline" onClick={prev} disabled={stepIndex === 0}>
              <ArrowLeft className="mr-1 h-4 w-4" /> Back
            </Button>
            {step === 'review' ? (
              <Button onClick={submit} disabled={submitting}>
                <Check className="mr-1 h-4 w-4" /> {submitting ? 'Submitting…' : 'Submit Admission'}
              </Button>
            ) : (
              <Button onClick={next}>
                Next <ArrowRight className="ml-1 h-4 w-4" />
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function Group({
  label,
  children,
  className,
}: {
  label: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={`space-y-1.5 ${className || ''}`}>
      <Label>{label}</Label>
      {children}
    </div>
  );
}

function ReviewSection({ title, items }: { title: string; items: [string, string][] }) {
  return (
    <div className="rounded-lg border p-4">
      <h3 className="mb-3 text-sm font-semibold text-foreground">{title}</h3>
      <dl className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {items.map(([k, v]) => (
          <div key={k} className="flex justify-between text-sm sm:block">
            <dt className="text-muted-foreground">{k}</dt>
            <dd className="font-medium text-foreground capitalize">{v}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
