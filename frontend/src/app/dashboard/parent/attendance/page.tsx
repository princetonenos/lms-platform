'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { attendanceApi } from '@/lib/api/attendance';
import { useAuthStore } from '@/store/auth-store';
import { CalendarCheck, CheckCircle2, Clock, Users, XCircle, BarChart3 } from 'lucide-react';

export default function ParentAttendancePage() {
  const router = useRouter();
  const { user } = useAuthStore();
  const [children, setChildren] = useState<any[]>([]);
  const [selectedChild, setSelectedChild] = useState('');
  const [attendance, setAttendance] = useState<any[]>([]);
  const [summary, setSummary] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user?.primary_role !== 'parent') {
      router.push('/dashboard');
      return;
    }
    const mockChildren = [
      { id: '1', name: 'John Doe', class: 'Form 1A' },
      { id: '2', name: 'Jane Doe', class: 'Form 2B' },
    ];
    setChildren(mockChildren);
    if (mockChildren.length > 0) {
      setSelectedChild(mockChildren[0].id);
      loadAttendance(mockChildren[0].id);
    } else {
      setLoading(false);
    }
  }, [user, router]);

  const loadAttendance = async (studentId: string) => {
    try {
      setLoading(true);
      const [recordsRes, summaryRes] = await Promise.all([
        attendanceApi.getStudentAttendance(studentId),
        attendanceApi.getStudentAttendance(studentId), // summary endpoint if available
      ]);
      setAttendance(recordsRes || []);
      // Calculate summary from records
      const records = recordsRes || [];
      const present = records.filter((r: any) => r.status === 'present').length;
      const absent = records.filter((r: any) => r.status === 'absent').length;
      const late = records.filter((r: any) => r.status === 'late').length;
      const excused = records.filter((r: any) => r.status === 'excused').length;
      const total = records.length;
      setSummary({ present, absent, late, excused, total });
    } catch (err) {
      toast.error('Failed to load attendance');
    } finally {
      setLoading(false);
    }
  };

  const handleChildChange = (childId: string) => {
    setSelectedChild(childId);
    loadAttendance(childId);
  };

  const selectedChildData = children.find((c) => c.id === selectedChild);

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
          <p className="text-muted-foreground">Monitor your children's attendance records</p>
        </div>
        <Select value={selectedChild} onValueChange={handleChildChange}>
          <SelectTrigger className="w-[240px]">
            <SelectValue placeholder="Select child" />
          </SelectTrigger>
          <SelectContent>
            {children.map((child) => (
              <SelectItem key={child.id} value={child.id}>{child.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {selectedChildData && (
        <Card>
          <CardContent className="flex items-center gap-4 py-6">
            <div className="bg-primary/10 p-4 rounded-full">
              <Users className="h-8 w-8 text-primary" />
            </div>
            <div>
              <h2 className="text-xl font-bold">{selectedChildData.name}</h2>
              <p className="text-muted-foreground">{selectedChildData.class}</p>
            </div>
          </CardContent>
        </Card>
      )}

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
            <CalendarCheck className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {summary?.total > 0
                ? `${(((summary.present + summary.late) / summary.total) * 100).toFixed(1)}%`
                : '—'}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recent Attendance Records</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {attendance.slice(0, 20).map((record: any, i: number) => (
            <div key={i} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
              <div className="flex items-center gap-3">
                <div className={`p-2 rounded-md ${
                  record.status === 'present' ? 'bg-green-100' :
                  record.status === 'absent' ? 'bg-red-100' :
                  record.status === 'late' ? 'bg-yellow-100' :
                  'bg-gray-100'
                }`}>
                  <CalendarCheck className={`h-4 w-4 ${
                    record.status === 'present' ? 'text-green-600' :
                    record.status === 'absent' ? 'text-red-600' :
                    record.status === 'late' ? 'text-yellow-600' :
                    'text-gray-600'
                  }`} />
                </div>
                <div>
                  <div className="font-medium">{new Date(record.date).toLocaleDateString()}</div>
                  <div className="text-sm text-muted-foreground">{record.class?.name || 'Class'}</div>
                </div>
              </div>
              <Badge
                variant={
                  record.status === 'present' ? 'default' :
                  record.status === 'absent' ? 'destructive' :
                  record.status === 'late' ? 'secondary' :
                  'outline'
                }
              >
                {record.status}
              </Badge>
            </div>
          ))}
          {attendance.length === 0 && (
            <div className="text-center py-12 text-muted-foreground">
              <BarChart3 className="h-12 w-12 mx-auto mb-4" />
              <p>No attendance records available</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
