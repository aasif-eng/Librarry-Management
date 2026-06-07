'use client';

import * as React from 'react';
import { toast } from 'sonner';
import api from '@/lib/api';
import { getErrorMessage } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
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

interface BulkMarkDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  date: string;
  onDone: () => void;
}

export function BulkMarkDialog({ open, onOpenChange, date, onDone }: BulkMarkDialogProps) {
  const [status, setStatus] = React.useState<'present' | 'absent' | 'late'>('present');
  const [submitting, setSubmitting] = React.useState(false);

  async function submit() {
    setSubmitting(true);
    try {
      const res = await api.post('/attendance/bulk', { date, status });
      toast.success(`Marked ${res.data.data.marked} students as ${status}`);
      onDone();
      onOpenChange(false);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Bulk mark failed'));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Bulk Mark Attendance</DialogTitle>
          <DialogDescription>
            Apply a status to all active students for {date}.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-2">
          <Label>Status</Label>
          <Select value={status} onValueChange={(v) => setStatus(v as typeof status)}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="present">Present</SelectItem>
              <SelectItem value="absent">Absent</SelectItem>
              <SelectItem value="late">Late</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={submitting}>
            Cancel
          </Button>
          <Button onClick={submit} disabled={submitting}>
            {submitting ? 'Marking…' : 'Apply'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default BulkMarkDialog;
