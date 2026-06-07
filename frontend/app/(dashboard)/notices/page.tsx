'use client';

import * as React from 'react';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import api from '@/lib/api';
import { cn, formatDate, getErrorMessage } from '@/lib/utils';
import { PageHeader } from '@/components/shared/PageHeader';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Dialog,
  DialogContent,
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
import type { Notice, NoticeTarget, NoticeType } from '@/types';

const TYPE_BORDER: Record<NoticeType, string> = {
  general: 'border-l-indigo-500',
  urgent: 'border-l-red-500',
  fee: 'border-l-amber-500',
  holiday: 'border-l-emerald-500',
  event: 'border-l-violet-500',
};

const TYPE_VARIANT: Record<NoticeType, 'info' | 'destructive' | 'warning' | 'success' | 'secondary'> = {
  general: 'info',
  urgent: 'destructive',
  fee: 'warning',
  holiday: 'success',
  event: 'secondary',
};

interface NoticeFormState {
  title: string;
  body: string;
  type: NoticeType;
  target: NoticeTarget;
  published: boolean;
  expires_at: string;
}

const emptyForm: NoticeFormState = {
  title: '',
  body: '',
  type: 'general',
  target: 'all',
  published: true,
  expires_at: '',
};

export default function NoticesPage() {
  const [notices, setNotices] = React.useState<Notice[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<Notice | null>(null);
  const [deleteTarget, setDeleteTarget] = React.useState<Notice | null>(null);

  const fetchNotices = React.useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/notices');
      setNotices(res.data.data);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to load notices'));
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    fetchNotices();
  }, [fetchNotices]);

  async function handleDelete() {
    if (!deleteTarget) return;
    try {
      await api.delete(`/notices/${deleteTarget.id}`);
      toast.success('Notice deleted');
      fetchNotices();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to delete notice'));
    }
  }

  function openNew() {
    setEditing(null);
    setDialogOpen(true);
  }

  function openEdit(n: Notice) {
    setEditing(n);
    setDialogOpen(true);
  }

  return (
    <div>
      <PageHeader
        title="Notice Board"
        actions={
          <Button onClick={openNew}>
            <Plus className="mr-1 h-4 w-4" /> Post Notice
          </Button>
        }
      />

      {loading ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-40 w-full" />
          ))}
        </div>
      ) : notices.length === 0 ? (
        <p className="py-16 text-center text-sm text-muted-foreground">No notices published yet.</p>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {notices.map((n) => (
            <div
              key={n.id}
              className={cn('rounded-xl border border-l-4 bg-card p-5 shadow-sm', TYPE_BORDER[n.type])}
            >
              <div className="mb-2 flex items-start justify-between gap-2">
                <h3 className="font-semibold text-foreground">{n.title}</h3>
                <Badge variant={TYPE_VARIANT[n.type]} className="capitalize">
                  {n.type}
                </Badge>
              </div>
              <div
                className="prose prose-sm max-w-none text-sm text-muted-foreground"
                dangerouslySetInnerHTML={{ __html: n.body }}
              />
              <div className="mt-4 flex items-center justify-between border-t pt-3 text-xs text-muted-foreground">
                <span>{formatDate(n.created_at)}</span>
                <div className="flex gap-1">
                  <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => openEdit(n)}>
                    <Pencil className="h-3.5 w-3.5" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7 text-destructive hover:text-destructive"
                    onClick={() => setDeleteTarget(n)}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <NoticeDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        notice={editing}
        onDone={fetchNotices}
      />
      <ConfirmDialog
        open={!!deleteTarget}
        onOpenChange={(o) => !o && setDeleteTarget(null)}
        title="Delete notice?"
        description={`"${deleteTarget?.title}" will be permanently removed.`}
        confirmLabel="Delete"
        onConfirm={handleDelete}
      />
    </div>
  );
}

function NoticeDialog({
  open,
  onOpenChange,
  notice,
  onDone,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  notice: Notice | null;
  onDone: () => void;
}) {
  const [form, setForm] = React.useState<NoticeFormState>(emptyForm);
  const [submitting, setSubmitting] = React.useState(false);

  React.useEffect(() => {
    if (open) {
      setForm(
        notice
          ? {
              title: notice.title,
              body: notice.body,
              type: notice.type,
              target: notice.target,
              published: !!notice.published,
              expires_at: notice.expires_at ? notice.expires_at.slice(0, 10) : '',
            }
          : emptyForm
      );
    }
  }, [open, notice]);

  function set<K extends keyof NoticeFormState>(k: K, v: NoticeFormState[K]) {
    setForm((f) => ({ ...f, [k]: v }));
  }

  async function submit() {
    if (form.title.trim().length < 1 || form.body.trim().length < 1) {
      toast.error('Title and body are required');
      return;
    }
    setSubmitting(true);
    const payload = {
      ...form,
      published: form.published ? 1 : 0,
      expires_at: form.expires_at || null,
    };
    try {
      if (notice) {
        await api.put(`/notices/${notice.id}`, payload);
        toast.success('Notice updated');
      } else {
        await api.post('/notices', payload);
        toast.success('Notice posted');
      }
      onDone();
      onOpenChange(false);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to save notice'));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{notice ? 'Edit Notice' : 'Post Notice'}</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div className="space-y-1.5">
            <Label>Title</Label>
            <Input value={form.title} onChange={(e) => set('title', e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label>Body (HTML allowed)</Label>
            <Textarea rows={4} value={form.body} onChange={(e) => set('body', e.target.value)} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label>Type</Label>
              <Select value={form.type} onValueChange={(v) => set('type', v as NoticeType)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="general">General</SelectItem>
                  <SelectItem value="urgent">Urgent</SelectItem>
                  <SelectItem value="fee">Fee</SelectItem>
                  <SelectItem value="holiday">Holiday</SelectItem>
                  <SelectItem value="event">Event</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Target</Label>
              <Select value={form.target} onValueChange={(v) => set('target', v as NoticeTarget)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All</SelectItem>
                  <SelectItem value="active">Active Students</SelectItem>
                  <SelectItem value="shift_morning">Morning Shift</SelectItem>
                  <SelectItem value="shift_evening">Evening Shift</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Expires At</Label>
              <Input type="date" value={form.expires_at} onChange={(e) => set('expires_at', e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label>Published</Label>
              <Select
                value={form.published ? 'yes' : 'no'}
                onValueChange={(v) => set('published', v === 'yes')}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="yes">Published</SelectItem>
                  <SelectItem value="no">Draft</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={submitting}>
            Cancel
          </Button>
          <Button onClick={submit} disabled={submitting}>
            {submitting ? 'Saving…' : notice ? 'Update' : 'Post'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
