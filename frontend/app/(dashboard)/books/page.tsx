'use client';

import * as React from 'react';
import { Plus, BookUp } from 'lucide-react';
import { toast } from 'sonner';
import api from '@/lib/api';
import { formatCurrency, formatDate, getErrorMessage, todayISO } from '@/lib/utils';
import { PageHeader } from '@/components/shared/PageHeader';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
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
import type { Book, BookIssue, Student } from '@/types';

export default function BooksPage() {
  const [books, setBooks] = React.useState<Book[]>([]);
  const [issues, setIssues] = React.useState<BookIssue[]>([]);
  const [overdue, setOverdue] = React.useState<BookIssue[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [addOpen, setAddOpen] = React.useState(false);
  const [issueOpen, setIssueOpen] = React.useState(false);
  const [returnTarget, setReturnTarget] = React.useState<BookIssue | null>(null);

  const fetchAll = React.useCallback(async () => {
    setLoading(true);
    try {
      const [b, i, o] = await Promise.all([
        api.get('/books'),
        api.get('/books/issues'),
        api.get('/books/overdue'),
      ]);
      setBooks(b.data.data);
      setIssues(i.data.data);
      setOverdue(o.data.data);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to load books'));
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  async function handleReturn() {
    if (!returnTarget) return;
    try {
      const res = await api.put(`/books/return/${returnTarget.id}`);
      const fine = Number(res.data.data.fine_amount) || 0;
      toast.success(fine > 0 ? `Returned. Fine: ${formatCurrency(fine)}` : 'Book returned');
      fetchAll();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to return book'));
    }
  }

  const issuedOnly = issues.filter((i) => i.status === 'issued' || i.status === 'overdue');

  return (
    <div>
      <PageHeader
        title="Books & Resources"
        actions={
          <>
            <Button variant="outline" onClick={() => setIssueOpen(true)}>
              <BookUp className="mr-1 h-4 w-4" /> Issue Book
            </Button>
            <Button onClick={() => setAddOpen(true)}>
              <Plus className="mr-1 h-4 w-4" /> Add Book
            </Button>
          </>
        }
      />

      {loading ? (
        <Skeleton className="h-96 w-full" />
      ) : (
        <Tabs defaultValue="all">
          <TabsList>
            <TabsTrigger value="all">All Books ({books.length})</TabsTrigger>
            <TabsTrigger value="issued">Issued ({issuedOnly.length})</TabsTrigger>
            <TabsTrigger value="overdue">Overdue ({overdue.length})</TabsTrigger>
          </TabsList>

          <TabsContent value="all">
            <Card>
              <CardContent className="p-0">
                <Table>
                  <TableHeader className="bg-muted/40">
                    <TableRow>
                      <TableHead>Title</TableHead>
                      <TableHead>Author</TableHead>
                      <TableHead>Category</TableHead>
                      <TableHead>Shelf</TableHead>
                      <TableHead>Available</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {books.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={5} className="h-24 text-center text-sm text-muted-foreground">
                          No books yet.
                        </TableCell>
                      </TableRow>
                    ) : (
                      books.map((b) => (
                        <TableRow key={b.id}>
                          <TableCell className="font-medium">{b.title}</TableCell>
                          <TableCell>{b.author || '—'}</TableCell>
                          <TableCell>{b.category || '—'}</TableCell>
                          <TableCell>{b.shelf_location || '—'}</TableCell>
                          <TableCell>
                            <Badge variant={b.available_copies > 0 ? 'success' : 'destructive'}>
                              {b.available_copies}/{b.total_copies}
                            </Badge>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="issued">
            <IssueList issues={issuedOnly} onReturn={setReturnTarget} showFine={false} />
          </TabsContent>

          <TabsContent value="overdue">
            <IssueList issues={overdue} onReturn={setReturnTarget} showFine />
          </TabsContent>
        </Tabs>
      )}

      <AddBookDialog open={addOpen} onOpenChange={setAddOpen} onDone={fetchAll} />
      <IssueBookDialog open={issueOpen} onOpenChange={setIssueOpen} books={books} onDone={fetchAll} />
      <ConfirmDialog
        open={!!returnTarget}
        onOpenChange={(o) => !o && setReturnTarget(null)}
        title="Return this book?"
        description={`Return "${returnTarget?.title}". Any overdue fine (₨10/day) will be calculated automatically.`}
        confirmLabel="Return"
        destructive={false}
        onConfirm={handleReturn}
      />
    </div>
  );
}

function IssueList({
  issues,
  onReturn,
  showFine,
}: {
  issues: BookIssue[];
  onReturn: (i: BookIssue) => void;
  showFine: boolean;
}) {
  return (
    <Card>
      <CardContent className="p-0">
        <Table>
          <TableHeader className="bg-muted/40">
            <TableRow>
              <TableHead>Book</TableHead>
              <TableHead>Student</TableHead>
              <TableHead>Issued</TableHead>
              <TableHead>Due</TableHead>
              {showFine && <TableHead>Fine</TableHead>}
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {issues.length === 0 ? (
              <TableRow>
                <TableCell colSpan={showFine ? 7 : 6} className="h-24 text-center text-sm text-muted-foreground">
                  No records.
                </TableCell>
              </TableRow>
            ) : (
              issues.map((i) => (
                <TableRow key={i.id}>
                  <TableCell className="font-medium">{i.title}</TableCell>
                  <TableCell>{i.full_name}</TableCell>
                  <TableCell>{formatDate(i.issue_date)}</TableCell>
                  <TableCell>{formatDate(i.due_date)}</TableCell>
                  {showFine && <TableCell>{formatCurrency(i.fine_amount)}</TableCell>}
                  <TableCell>
                    <Badge variant={i.status === 'overdue' ? 'destructive' : 'info'} className="capitalize">
                      {i.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button size="sm" variant="outline" onClick={() => onReturn(i)}>
                      Return
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}

function AddBookDialog({
  open,
  onOpenChange,
  onDone,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  onDone: () => void;
}) {
  const [form, setForm] = React.useState({
    title: '',
    author: '',
    isbn: '',
    publisher: '',
    category: '',
    total_copies: '1',
    shelf_location: '',
  });
  const [submitting, setSubmitting] = React.useState(false);

  function set(k: keyof typeof form, v: string) {
    setForm((f) => ({ ...f, [k]: v }));
  }

  async function submit() {
    if (form.title.trim().length < 1) {
      toast.error('Title is required');
      return;
    }
    setSubmitting(true);
    try {
      await api.post('/books', { ...form, total_copies: Number(form.total_copies) || 1 });
      toast.success('Book added');
      onDone();
      onOpenChange(false);
      setForm({ title: '', author: '', isbn: '', publisher: '', category: '', total_copies: '1', shelf_location: '' });
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to add book'));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Add Book</DialogTitle>
        </DialogHeader>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Title" className="sm:col-span-2">
            <Input value={form.title} onChange={(e) => set('title', e.target.value)} />
          </Field>
          <Field label="Author">
            <Input value={form.author} onChange={(e) => set('author', e.target.value)} />
          </Field>
          <Field label="ISBN">
            <Input value={form.isbn} onChange={(e) => set('isbn', e.target.value)} />
          </Field>
          <Field label="Publisher">
            <Input value={form.publisher} onChange={(e) => set('publisher', e.target.value)} />
          </Field>
          <Field label="Category">
            <Input value={form.category} onChange={(e) => set('category', e.target.value)} />
          </Field>
          <Field label="Total Copies">
            <Input type="number" value={form.total_copies} onChange={(e) => set('total_copies', e.target.value)} />
          </Field>
          <Field label="Shelf Location">
            <Input value={form.shelf_location} onChange={(e) => set('shelf_location', e.target.value)} />
          </Field>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={submitting}>
            Cancel
          </Button>
          <Button onClick={submit} disabled={submitting}>
            {submitting ? 'Saving…' : 'Add Book'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function IssueBookDialog({
  open,
  onOpenChange,
  books,
  onDone,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  books: Book[];
  onDone: () => void;
}) {
  const [students, setStudents] = React.useState<Student[]>([]);
  const [studentId, setStudentId] = React.useState('');
  const [bookId, setBookId] = React.useState('');
  const [dueDate, setDueDate] = React.useState('');
  const [submitting, setSubmitting] = React.useState(false);

  React.useEffect(() => {
    if (!open) return;
    api
      .get('/students', { params: { status: 'active', limit: 100 } })
      .then((res) => setStudents(res.data.data.rows))
      .catch(() => {});
    const d = new Date();
    d.setDate(d.getDate() + 14);
    setDueDate(d.toISOString().slice(0, 10));
  }, [open]);

  async function submit() {
    if (!studentId || !bookId || !dueDate) {
      toast.error('Student, book and due date are required');
      return;
    }
    setSubmitting(true);
    try {
      await api.post('/books/issue', {
        student_id: Number(studentId),
        book_id: Number(bookId),
        issue_date: todayISO(),
        due_date: dueDate,
      });
      toast.success('Book issued');
      onDone();
      onOpenChange(false);
      setStudentId('');
      setBookId('');
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to issue book'));
    } finally {
      setSubmitting(false);
    }
  }

  const availableBooks = books.filter((b) => b.available_copies > 0);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Issue Book</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <Field label="Student">
            <Select value={studentId} onValueChange={setStudentId}>
              <SelectTrigger>
                <SelectValue placeholder="Select student" />
              </SelectTrigger>
              <SelectContent>
                {students.map((s) => (
                  <SelectItem key={s.id} value={String(s.id)}>
                    {s.full_name} ({s.student_id})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
          <Field label="Book">
            <Select value={bookId} onValueChange={setBookId}>
              <SelectTrigger>
                <SelectValue placeholder="Select book" />
              </SelectTrigger>
              <SelectContent>
                {availableBooks.map((b) => (
                  <SelectItem key={b.id} value={String(b.id)}>
                    {b.title} ({b.available_copies} left)
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
          <Field label="Due Date">
            <Input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
          </Field>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={submitting}>
            Cancel
          </Button>
          <Button onClick={submit} disabled={submitting}>
            {submitting ? 'Issuing…' : 'Issue Book'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function Field({ label, children, className }: { label: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={`space-y-1.5 ${className || ''}`}>
      <Label>{label}</Label>
      {children}
    </div>
  );
}
