'use client';

import * as React from 'react';
import { Plus } from 'lucide-react';
import { toast } from 'sonner';
import api from '@/lib/api';
import { formatDate, getErrorMessage } from '@/lib/utils';
import { PageHeader } from '@/components/shared/PageHeader';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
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
import type { Admin, LibraryConfig, Role } from '@/types';

export default function SettingsPage() {
  return (
    <div>
      <PageHeader title="Settings" description="Manage your library configuration and team" />
      <Tabs defaultValue="config">
        <TabsList>
          <TabsTrigger value="config">Library Config</TabsTrigger>
          <TabsTrigger value="admins">Admin Users</TabsTrigger>
        </TabsList>
        <TabsContent value="config">
          <ConfigTab />
        </TabsContent>
        <TabsContent value="admins">
          <AdminsTab />
        </TabsContent>
      </Tabs>
    </div>
  );
}

function ConfigTab() {
  const [config, setConfig] = React.useState<LibraryConfig | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [saving, setSaving] = React.useState(false);

  React.useEffect(() => {
    api
      .get('/config')
      .then((res) => setConfig(res.data.data))
      .catch((err) => toast.error(getErrorMessage(err, 'Failed to load config')))
      .finally(() => setLoading(false));
  }, []);

  function set<K extends keyof LibraryConfig>(k: K, v: LibraryConfig[K]) {
    setConfig((c) => (c ? { ...c, [k]: v } : c));
  }

  async function save() {
    if (!config) return;
    setSaving(true);
    try {
      const res = await api.put('/config', config);
      setConfig(res.data.data);
      toast.success('Configuration saved');
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to save config'));
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <Skeleton className="h-80 w-full" />;
  if (!config) return <p className="text-sm text-muted-foreground">No configuration found.</p>;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Library Configuration</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-1.5 sm:col-span-2">
            <Label>Library Name</Label>
            <Input value={config.library_name} onChange={(e) => set('library_name', e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label>Total Seats</Label>
            <Input
              type="number"
              value={config.total_seats}
              onChange={(e) => set('total_seats', Number(e.target.value))}
            />
          </div>
          <div className="space-y-1.5">
            <Label>Monthly Fee (₨)</Label>
            <Input
              type="number"
              value={config.monthly_fee}
              onChange={(e) => set('monthly_fee', Number(e.target.value))}
            />
          </div>
          <div className="space-y-1.5">
            <Label>Open Time</Label>
            <Input type="time" value={config.open_time?.slice(0, 5) || ''} onChange={(e) => set('open_time', e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label>Close Time</Label>
            <Input type="time" value={config.close_time?.slice(0, 5) || ''} onChange={(e) => set('close_time', e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label>Contact</Label>
            <Input value={config.contact || ''} onChange={(e) => set('contact', e.target.value)} />
          </div>
          <div className="space-y-1.5 sm:col-span-2">
            <Label>Address</Label>
            <Textarea value={config.address || ''} onChange={(e) => set('address', e.target.value)} rows={2} />
          </div>
        </div>
        <div className="flex justify-end">
          <Button onClick={save} disabled={saving}>
            {saving ? 'Saving…' : 'Save Changes'}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

function AdminsTab() {
  const [admins, setAdmins] = React.useState<Admin[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [forbidden, setForbidden] = React.useState(false);
  const [dialogOpen, setDialogOpen] = React.useState(false);

  const fetchAdmins = React.useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/admins');
      setAdmins(res.data.data);
    } catch (err: unknown) {
      const status = (err as { response?: { status?: number } })?.response?.status;
      if (status === 403) setForbidden(true);
      else toast.error(getErrorMessage(err, 'Failed to load admins'));
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    fetchAdmins();
  }, [fetchAdmins]);

  async function toggleActive(a: Admin) {
    try {
      await api.put(`/admins/${a.id}/toggle-active`);
      toast.success('Updated');
      fetchAdmins();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to update admin'));
    }
  }

  if (forbidden) {
    return (
      <Card>
        <CardContent className="p-8 text-center text-sm text-muted-foreground">
          Only Super Admins can manage admin users.
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between space-y-0">
        <CardTitle>Admin Users</CardTitle>
        <Button onClick={() => setDialogOpen(true)}>
          <Plus className="mr-1 h-4 w-4" /> Add Admin
        </Button>
      </CardHeader>
      <CardContent className="p-0">
        {loading ? (
          <div className="p-6">
            <Skeleton className="h-40 w-full" />
          </div>
        ) : (
          <Table>
            <TableHeader className="bg-muted/40">
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Last Login</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {admins.map((a) => (
                <TableRow key={a.id}>
                  <TableCell className="font-medium">{a.name}</TableCell>
                  <TableCell>{a.email}</TableCell>
                  <TableCell className="capitalize">{a.role.replace('_', ' ')}</TableCell>
                  <TableCell>{a.last_login ? formatDate(a.last_login) : '—'}</TableCell>
                  <TableCell>
                    <Badge variant={a.is_active ? 'success' : 'secondary'}>
                      {a.is_active ? 'Active' : 'Inactive'}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button variant="outline" size="sm" onClick={() => toggleActive(a)}>
                      {a.is_active ? 'Deactivate' : 'Activate'}
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>

      <AddAdminDialog open={dialogOpen} onOpenChange={setDialogOpen} onDone={fetchAdmins} />
    </Card>
  );
}

function AddAdminDialog({
  open,
  onOpenChange,
  onDone,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  onDone: () => void;
}) {
  const [form, setForm] = React.useState({ name: '', email: '', password: '', role: 'admin' as Role });
  const [submitting, setSubmitting] = React.useState(false);

  function set(k: keyof typeof form, v: string) {
    setForm((f) => ({ ...f, [k]: v }));
  }

  async function submit() {
    if (!form.name || !form.email || form.password.length < 6) {
      toast.error('Name, email and a 6+ char password are required');
      return;
    }
    setSubmitting(true);
    try {
      await api.post('/admins', form);
      toast.success('Admin created');
      onDone();
      onOpenChange(false);
      setForm({ name: '', email: '', password: '', role: 'admin' });
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to create admin'));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Add Admin</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div className="space-y-1.5">
            <Label>Name</Label>
            <Input value={form.name} onChange={(e) => set('name', e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label>Email</Label>
            <Input type="email" value={form.email} onChange={(e) => set('email', e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label>Password</Label>
            <Input type="password" value={form.password} onChange={(e) => set('password', e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label>Role</Label>
            <Select value={form.role} onValueChange={(v) => set('role', v)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="super_admin">Super Admin</SelectItem>
                <SelectItem value="admin">Admin</SelectItem>
                <SelectItem value="receptionist">Receptionist</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={submitting}>
            Cancel
          </Button>
          <Button onClick={submit} disabled={submitting}>
            {submitting ? 'Creating…' : 'Create Admin'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
