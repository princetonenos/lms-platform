'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { toast } from 'sonner';
import { assessmentApi } from '@/lib/api/assessment';
import { academicApi } from '@/lib/api/academic';
import { useAuthStore } from '@/store/auth-store';
import { BookOpen, GraduationCap, TrendingUp, Users } from 'lucide-react';

export default function TeacherGradebookPage() {
  const router = useRouter();
  const { user } = useAuthStore();
  const [classes, setClasses] = useState<any[]>([]);
  const [selectedClass, setSelectedClass] = useState('');
  const [gradebook, setGradebook] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user?.primary_role !== 'teacher') {
      router.push('/dashboard');
      return;
    }
    loadClasses();
  }, [user, router]);

  const loadClasses = async () => {
    try {
      setLoading(true);
      const res = await academicApi.getClasses();
      setClasses(res || []);
    } catch (err) {
      toast.error('Failed to load classes');
    } finally {
      setLoading(false);
    }
  };

  const loadGradebook = async (classId: string) => {
    try {
      setLoading(true);
      const res = await assessmentApi.getClassGradebook(classId);
      setGradebook(res);
    } catch (err) {
      toast.error('Failed to load gradebook');
    } finally {
      setLoading(false);
    }
  };

  const handleClassChange = (classId: string) => {
    setSelectedClass(classId);
    if (classId) loadGradebook(classId);
  };

  // Build a matrix: rows = students, columns = unique assignments/exams
  const getStudentScores = () => {
    if (!gradebook) return { rows: [], assessments: [] };
    const { students, examResults, assignmentSubmissions } = gradebook;

    // Collect all unique assessments
    const assessments = new Map<string, { id: string; name: string; type: string; maxMarks: number }>();
    examResults?.forEach((r: any) => {
      const key = `exam-${r.schedule_id}`;
      if (!assessments.has(key)) {
        assessments.set(key, {
          id: key,
          name: `${r.schedule?.subject?.name || 'Subject'} Exam`,
          type: 'exam',
          maxMarks: r.schedule?.max_marks || 100,
        });
      }
    });
    assignmentSubmissions?.forEach((s: any) => {
      const key = `assignment-${s.assignment_id}`;
      if (!assessments.has(key)) {
        assessments.set(key, {
          id: key,
          name: s.assignment?.title || 'Assignment',
          type: 'assignment',
          maxMarks: s.assignment?.max_marks || 100,
        });
      }
    });

    const assessmentList = Array.from(assessments.values());

    // Build student rows
    const rows = students?.map((student: any) => {
      const scores: Record<string, number | null> = {};
      assessmentList.forEach((a) => {
        scores[a.id] = null;
      });

      examResults?.forEach((r: any) => {
        if (r.student_id === student.id) {
          const key = `exam-${r.schedule_id}`;
          scores[key] = r.marks_obtained;
        }
      });

      assignmentSubmissions?.forEach((s: any) => {
        if (s.student_id === student.id && s.status === 'graded') {
          const key = `assignment-${s.assignment_id}`;
          scores[key] = s.marks;
        }
      });

      // Calculate average
      const validScores = Object.values(scores).filter((s) => s != null) as number[];
      const average = validScores.length > 0
        ? validScores.reduce((a, b) => a + b, 0) / validScores.length
        : null;

      return { student, scores, average };
    }) || [];

    return { rows, assessments: assessmentList };
  };

  const { rows, assessments } = getStudentScores();

  if (loading && !gradebook) {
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
          <h1 className="text-3xl font-bold tracking-tight">Gradebook</h1>
          <p className="text-muted-foreground">View and manage student grades</p>
        </div>
        <Select value={selectedClass} onValueChange={handleClassChange}>
          <SelectTrigger className="w-[240px]">
            <SelectValue placeholder="Select a class" />
          </SelectTrigger>
          <SelectContent>
            {classes.map((cls) => (
              <SelectItem key={cls.id} value={cls.id}>{cls.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {!selectedClass ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <GraduationCap className="h-12 w-12 text-muted-foreground mb-4" />
            <p className="text-lg font-medium">Select a class to view grades</p>
            <p className="text-muted-foreground">Choose a class from the dropdown above</p>
          </CardContent>
        </Card>
      ) : (
        <>
          <div className="grid gap-4 md:grid-cols-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Students</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{gradebook?.students?.length || 0}</div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Exams</CardTitle>
                <BookOpen className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {new Set(gradebook?.examResults?.map((r: any) => r.schedule_id)).size}
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Assignments</CardTitle>
                <BookOpen className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {new Set(gradebook?.assignmentSubmissions?.map((s: any) => s.assignment_id)).size}
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Class Average</CardTitle>
                <TrendingUp className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {rows.length > 0
                    ? (
                        rows.reduce((sum: number, r: any) => sum + (r.average || 0), 0) /
                        rows.filter((r: any) => r.average != null).length || 0
                      ).toFixed(1)
                    : '—'}
                  %
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Student Grades</CardTitle>
            </CardHeader>
            <CardContent className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-3 px-4 font-medium">Student</th>
                    {assessments.map((a: { id: string; name: string; type: string; maxMarks: number }) => (
                      <th key={a.id} className="text-center py-3 px-2 font-medium min-w-[100px]">
                        <div>{a.name}</div>
                        <div className="text-xs text-muted-foreground">{a.type} / {a.maxMarks}</div>
                      </th>
                    ))}
                    <th className="text-center py-3 px-4 font-medium">Average</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row: any) => (
                    <tr key={row.student.id} className="border-b last:border-0 hover:bg-muted/50">
                      <td className="py-3 px-4 font-medium">
                        {row.student.user?.profile?.first_name} {row.student.user?.profile?.last_name}
                      </td>
                      {assessments.map((a: { id: string; name: string; type: string; maxMarks: number }) => {
                        const score = row.scores[a.id];
                        const pct = score != null ? (score / a.maxMarks) * 100 : null;
                        return (
                          <td key={a.id} className="text-center py-3 px-2">
                            {score != null && pct != null ? (
                              <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
                                pct >= 70 ? 'bg-green-100 text-green-800' :
                                pct >= 50 ? 'bg-yellow-100 text-yellow-800' :
                                'bg-red-100 text-red-800'
                              }`}>
                                {score} / {a.maxMarks}
                              </span>
                            ) : (
                              <span className="text-muted-foreground">—</span>
                            )}
                          </td>
                        );
                      })}
                      <td className="text-center py-3 px-4 font-bold">
                        {row.average != null ? `${row.average.toFixed(1)}%` : '—'}
                      </td>
                    </tr>
                  ))}
                  {rows.length === 0 && (
                    <tr>
                      <td colSpan={assessments.length + 2} className="text-center py-8 text-muted-foreground">
                        No grade data available for this class
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
