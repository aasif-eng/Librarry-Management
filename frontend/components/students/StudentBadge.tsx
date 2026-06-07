import { Badge } from '@/components/ui/badge';
import type { StudentStatus } from '@/types';

const STATUS_MAP: Record<StudentStatus, { label: string; variant: 'success' | 'warning' | 'destructive' | 'secondary' }> = {
  active: { label: 'Active', variant: 'success' },
  pending: { label: 'Pending', variant: 'warning' },
  suspended: { label: 'Suspended', variant: 'destructive' },
  expired: { label: 'Expired', variant: 'secondary' },
};

export function StudentBadge({ status }: { status: StudentStatus }) {
  const cfg = STATUS_MAP[status] || STATUS_MAP.pending;
  return <Badge variant={cfg.variant}>{cfg.label}</Badge>;
}

export default StudentBadge;
