'use client';

import * as React from 'react';
import Link from 'next/link';
import { type ColumnDef } from '@tanstack/react-table';
import { Eye, Pencil, Ban } from 'lucide-react';
import { toast } from 'sonner';
import api from '@/lib/api';
import { getErrorMessage } from '@/lib/utils';
import { DataTable } from '@/components/shared/DataTable';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
import { StudentBadge } from '@/components/students/StudentBadge';
import { StudentForm } from '@/components/students/StudentForm';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import type { Student } from '@/types';

interface StudentTableProps {
  students: Student[];
  onChanged: () => void;
}

export function StudentTable({ students, onChanged }: StudentTableProps) {
  const [editing, setEditing] = React.useState<Student | null>(null);
  const [suspendTarget, setSuspendTarget] = React.useState<Student | null>(null);

  async function handleSuspend() {
    if (!suspendTarget) return;
    try {
      await api.delete(`/students/${suspendTarget.id}`);
      toast.success(`${suspendTarget.full_name} suspended`);
      onChanged();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to suspend student'));
    }
  }

  const columns: ColumnDef<Student>[] = [
    {
      accessorKey: 'student_id',
      header: 'Student ID',
      cell: ({ row }) => <span className="font-mono text-xs font-medium">{row.original.student_id}</span>,
    },
    {
      accessorKey: 'full_name',
      header: 'Name',
      cell: ({ row }) => <span className="font-medium">{row.original.full_name}</span>,
    },
    { accessorKey: 'phone', header: 'Phone', cell: ({ row }) => row.original.phone || '—' },
    {
      accessorKey: 'institution',
      header: 'Institution',
      cell: ({ row }) => row.original.institution || '—',
    },
    {
      accessorKey: 'status',
      header: 'Status',
      cell: ({ row }) => <StudentBadge status={row.original.status} />,
    },
    {
      id: 'actions',
      header: 'Actions',
      cell: ({ row }) => {
        const s = row.original;
        return (
          <div className="flex items-center gap-1">
            <Button asChild variant="ghost" size="icon" title="View">
              <Link href={`/students/${s.id}`}>
                <Eye className="h-4 w-4" />
              </Link>
            </Button>
            <Button variant="ghost" size="icon" title="Edit" onClick={() => setEditing(s)}>
              <Pencil className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              title="Suspend"
              className="text-destructive hover:text-destructive"
              disabled={s.status === 'suspended'}
              onClick={() => setSuspendTarget(s)}
            >
              <Ban className="h-4 w-4" />
            </Button>
          </div>
        );
      },
    },
  ];

  return (
    <>
      <DataTable columns={columns} data={students} emptyMessage="No students found." />

      <Dialog open={!!editing} onOpenChange={(o) => !o && setEditing(null)}>
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>Edit Student</DialogTitle>
          </DialogHeader>
          {editing && (
            <StudentForm
              initial={editing}
              studentId={editing.id}
              onCancel={() => setEditing(null)}
              onSuccess={() => {
                setEditing(null);
                onChanged();
              }}
            />
          )}
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={!!suspendTarget}
        onOpenChange={(o) => !o && setSuspendTarget(null)}
        title="Suspend student?"
        description={`This will set ${suspendTarget?.full_name}'s status to suspended.`}
        confirmLabel="Suspend"
        onConfirm={handleSuspend}
      />
    </>
  );
}

export default StudentTable;
