'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';
import { DataTable } from '@/components/shared/data-table';
import { attendanceApi } from '@/lib/api/attendance';
import { academicApi } from '@/lib/api/academic';
import { useAuthStore } from '@/store/auth-store';
import { CalendarCheck, CheckCircle2, Clock, Plus, Users, XCircle } from 'lucide-react';

export default function AdminAttendancePage() {
  const router = useRouter();
  const { user } = useAuthStore();
  const [sessions, setSessions] = useState<any[]>([]);
  const [classes, setClasses] = useState<any[]>([]);
  const [selectedClass, setSelectedClass] = useState('');
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [summary, setSummary] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    classId: '',
    streamId: '',
    date: new Date().toISOString().split('T')[0],
    yearId: '',
  });

  useEffect(() => {
    if (user?.primary_role !== 'institution_admin') {
      router.push('/dashboard');
      return;
    }
    loadClasses();
    loadSessions();
  }, [user, router]);

  const loadClasses = async () => {
    try {
      const res = await academicApi.getClasses();
      setClasses(res || []);
    } catch (err) {
      toast.error('Failed to load classes');
    }
  };

  const loadSessions = async () => {
    try {
      setLoading(true);
      const res = await attendanceApi.getSessions();
      setSessions(res || []);
    } catch (err) {
      toast.error('Failed to load attendance sessions');
    } finally {
      setLoading(false);
    }
  };

  const loadSummary = async (classId: string, date: string) => {
    if (!classId) return;
    try {
      const res = await attendanceApi.getClassSummary(classId, date);
      setSummary(res);
    } catch (err) {
      toast.error('Failed to load class summary');
    }
  };

  const handleClassChange = (classId: string) => {
    setSelectedClass(classId);
    if (classId) loadSummary(classId, selectedDate);
  };

  const handleDateChange = (date: string) => {
    setSelectedDate(date);
    if (selectedClass) loadSummary(selectedClass, date);
  };

  const handleCreateSession = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await attendanceApi.createSession({
        class_id: formData.classId,
        stream_id: formData.streamId || undefined,
        date: new Date(formData.date),
        year_id: formData.yearId,
      });
      toast.success('Attendance session created');
      setDialogOpen(false);
      loadSessions();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to create session');
    }
  };

  const columns = [
    {
      key: 'date',
      header: 'Date',
      render: (row: any) => new Date(row.date).toLocaleDateString(),
      sortable: true,
    },
    {
      key: 'class',
      header: 'Class',
      render: (row: any) => row.class?.name || '—',
    },
    {
      key: 'stream',
      header: 'Stream',
      render: (row: any) => row.stream?.name || 'All',
    },
    {
      key: 'status',
      header: 'Status',
      render: (row: any) => (
        <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
          row.status === 'open' ? 'bg-green-100 text-green-800' :
          row.status === 'closed' ? 'bg-gray-100 text-gray-800' :
          'bg-yellow-100 text-yellow-800'
        }`}>
          {row.status}
        </span>
      ),
    },
    {
      key: 'marked',
      header: 'Marked',
      render: (row: any) => `${row._count?.records || 0} students`,
    },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Attendance</h1>
          <p className="text-muted-foreground">Track and manage student attendance</p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              New Session
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle>Create Attendance Session</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleCreateSession} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="classId">Class *</Label>
                <Select value={formData.classId} onValueChange={(v) => setFormData({ ...formData, classId: v })}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select class" />
                  </SelectTrigger>
                  <SelectContent>
                    {classes.map((c) => (
                      <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="date">Date *</Label>
                <Input
                  id="date"
                  type="date"
                  value={formData.date}
                  onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                  required
                />
              </div>
              <Button type="submit" className="w-full">Create Session</Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Present</CardTitle>
            <CheckCircle2 className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{summary?.present || 0}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Absent</CardTitle>
            <XCircle className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{summary?.absent || 0}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Late</CardTitle>
            <Clock className="h-4 w-4 text-yellow-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{summary?.late || 0}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Attendance Rate</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {summary?.total > 0 ? `${((summary.present / summary.total) * 100).toFixed(1)}%` : '—'}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="flex gap-4 items-center">
        <div className="w-[240px]">
          <Label className="mb-1 block text-sm">Class</Label>
          <Select value={selectedClass} onValueChange={handleClassChange}>
            <SelectTrigger>
              <SelectValue placeholder="Select class" />
            </SelectTrigger>
            <SelectContent>
              {classes.map((c) => (
                <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="w-[200px]">
          <Label className="mb-1 block text-sm">Date</Label>
          <Input type="date" value={selectedDate} onChange={(e) => handleDateChange(e.target.value)} />
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Attendance Sessions</CardTitle>
        </CardHeader>
        <CardContent>
          <DataTable
            columns={columns}
            data={sessions}
            keyExtractor={(row) => row.id}
            actions={(row) => [
              { label: 'View Details', onClick: () => router.push(`/dashboard/admin/attendance/${row.id}`) },
              { label: 'Mark Attendance', onClick: () => toast.info('Mark attendance coming soon') },
            ]}
          />
        </CardContent>
      </Card>
    </div>
  );
}
