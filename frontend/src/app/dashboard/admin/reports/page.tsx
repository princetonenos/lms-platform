'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { toast } from 'sonner';
import { DataTable } from '@/components/shared/data-table';
import { analyticsApi } from '@/lib/api/analytics';
import { academicApi } from '@/lib/api/academic';
import { useAuthStore } from '@/store/auth-store';
import { BarChart3, BookOpen, CalendarCheck, TrendingUp, Users } from 'lucide-react';

export default function AdminReportsPage() {
  const router = useRouter();
  const { user } = useAuthStore();
  const [loading, setLoading] = useState(true);
  const [classes, setClasses] = useState<any[]>([]);
  const [selectedClass, setSelectedClass] = useState('');
  const [attendanceReport, setAttendanceReport] = useState<any>(null);
  const [gradeReport, setGradeReport] = useState<any>(null);
  const [enrollmentTrends, setEnrollmentTrends] = useState<any[]>([]);

  useEffect(() => {
    if (user?.primary_role !== 'institution_admin') {
      router.push('/dashboard');
      return;
    }
    loadClasses();
    loadEnrollmentTrends();
  }, [user, router]);

  const loadClasses = async () => {
    try {
      const res = await academicApi.getClasses();
      setClasses(res || []);
    } catch (err) {
      toast.error('Failed to load classes');
    }
  };

  const loadEnrollmentTrends = async () => {
    try {
      const res = await analyticsApi.getEnrollmentTrends();
      setEnrollmentTrends(res || []);
    } catch (err) {
      toast.error('Failed to load enrollment trends');
    } finally {
      setLoading(false);
    }
  };

  const loadAttendanceReport = async (classId: string) => {
    try {
      const res = await analyticsApi.getAttendanceReport({ classId });
      setAttendanceReport(res);
    } catch (err) {
      toast.error('Failed to load attendance report');
    }
  };

  const loadGradeReport = async (classId: string) => {
    try {
      const res = await analyticsApi.getGradeReport({ classId });
      setGradeReport(res);
    } catch (err) {
      toast.error('Failed to load grade report');
    }
  };

  const handleClassChange = (classId: string) => {
    setSelectedClass(classId);
    if (classId) {
      loadAttendanceReport(classId);
      loadGradeReport(classId);
    }
  };

  const attendanceColumns = [
    { key: 'className', header: 'Class', sortable: true },
    {
      key: 'total',
      header: 'Total Records',
      render: (row: any) => row.total,
      sortable: true,
    },
    {
      key: 'presentPct',
      header: 'Present %',
      render: (row: any) => `${row.presentPct.toFixed(1)}%`,
      sortable: true,
    },
  ];

  const gradeColumns = [
    { key: 'subject', header: 'Subject', sortable: true },
    {
      key: 'average',
      header: 'Average Score',
      render: (row: any) => row.average.toFixed(1),
      sortable: true,
    },
    { key: 'count', header: 'Grades', sortable: true },
  ];

  const enrollmentColumns = [
    { key: 'month', header: 'Month', sortable: true },
    { key: 'enrolled', header: 'Enrolled', sortable: true },
    { key: 'dropped', header: 'Dropped', sortable: true },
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
          <h1 className="text-3xl font-bold tracking-tight">Reports</h1>
          <p className="text-muted-foreground">Analytics and performance reports</p>
        </div>
        <Select value={selectedClass} onValueChange={handleClassChange}>
          <SelectTrigger className="w-[240px]">
            <SelectValue placeholder="Select a class" />
          </SelectTrigger>
          <SelectContent>
            {classes.map((c) => (
              <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Students</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{gradeReport?.totalGrades || 0}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Classes</CardTitle>
            <BookOpen className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{classes.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Attendance Rate</CardTitle>
            <CalendarCheck className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {attendanceReport?.classSummaries?.length > 0
                ? `${(
                    attendanceReport.classSummaries.reduce((s: number, c: any) => s + c.presentPct, 0) /
                    attendanceReport.classSummaries.length
                  ).toFixed(1)}%`
                : '—'}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Grade</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {gradeReport?.subjectAverages?.length > 0
                ? `${(
                    gradeReport.subjectAverages.reduce((s: number, g: any) => s + g.average, 0) /
                    gradeReport.subjectAverages.length
                  ).toFixed(1)}%`
                : '—'}
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="attendance" className="space-y-4">
        <TabsList>
          <TabsTrigger value="attendance">Attendance</TabsTrigger>
          <TabsTrigger value="grades">Grades</TabsTrigger>
          <TabsTrigger value="enrollment">Enrollment</TabsTrigger>
        </TabsList>

        <TabsContent value="attendance">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CalendarCheck className="h-5 w-5" />
                Attendance Report
              </CardTitle>
            </CardHeader>
            <CardContent>
              {selectedClass ? (
                <DataTable
                  columns={attendanceColumns}
                  data={attendanceReport?.classSummaries || []}
                  keyExtractor={(row) => row.classId}
                />
              ) : (
                <div className="text-center py-12 text-muted-foreground">
                  <BarChart3 className="h-12 w-12 mx-auto mb-4" />
                  <p>Select a class to view attendance report</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="grades">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5" />
                Grade Distribution
              </CardTitle>
            </CardHeader>
            <CardContent>
              {selectedClass ? (
                <DataTable
                  columns={gradeColumns}
                  data={gradeReport?.subjectAverages || []}
                  keyExtractor={(row, i) => `${row.subject}-${i}`}
                />
              ) : (
                <div className="text-center py-12 text-muted-foreground">
                  <BarChart3 className="h-12 w-12 mx-auto mb-4" />
                  <p>Select a class to view grade report</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="enrollment">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5" />
                Enrollment Trends
              </CardTitle>
            </CardHeader>
            <CardContent>
              <DataTable
                columns={enrollmentColumns}
                data={enrollmentTrends}
                keyExtractor={(row) => row.month}
              />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
