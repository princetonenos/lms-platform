'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { assessmentApi } from '@/lib/api/assessment';
import { useAuthStore } from '@/store/auth-store';
import { BookOpen, Calendar, FileText, GraduationCap, TrendingUp } from 'lucide-react';

export default function StudentGradesPage() {
  const router = useRouter();
  const { user } = useAuthStore();
  const [grades, setGrades] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user?.primary_role !== 'student') {
      router.push('/dashboard');
      return;
    }
    loadGrades();
  }, [user, router]);

  const loadGrades = async () => {
    try {
      setLoading(true);
      if (!user?.id) return;
      const res = await assessmentApi.getStudentGrades(user.id);
      setGrades(res || { examResults: [], quizAttempts: [], assignmentSubmissions: [] });
    } catch (err) {
      toast.error('Failed to load grades');
    } finally {
      setLoading(false);
    }
  };

  const getScoreColor = (score: number, max: number) => {
    const pct = (score / max) * 100;
    if (pct >= 70) return 'bg-green-100 text-green-800';
    if (pct >= 50) return 'bg-yellow-100 text-yellow-800';
    return 'bg-red-100 text-red-800';
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">My Grades</h1>
        <p className="text-muted-foreground">View your academic performance across all assessments</p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Exams Taken</CardTitle>
            <GraduationCap className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{grades?.examResults?.length || 0}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Quizzes Completed</CardTitle>
            <BookOpen className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{grades?.quizAttempts?.length || 0}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Assignments Submitted</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{grades?.assignmentSubmissions?.length || 0}</div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="exams" className="space-y-4">
        <TabsList>
          <TabsTrigger value="exams">Exams</TabsTrigger>
          <TabsTrigger value="quizzes">Quizzes</TabsTrigger>
          <TabsTrigger value="assignments">Assignments</TabsTrigger>
        </TabsList>

        <TabsContent value="exams">
          <Card>
            <CardHeader>
              <CardTitle>Exam Results</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {grades?.examResults?.length > 0 ? (
                grades.examResults.map((result: any) => (
                  <div
                    key={result.id}
                    className="flex items-center justify-between p-4 rounded-lg border hover:bg-muted/50 transition-colors"
                  >
                    <div className="space-y-1">
                      <div className="font-medium">{result.schedule?.subject?.name}</div>
                      <div className="text-sm text-muted-foreground flex items-center gap-2">
                        <Calendar className="h-3.5 w-3.5" />
                        {result.schedule?.exam?.name}
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <Badge className={getScoreColor(result.marks_obtained, result.schedule?.max_marks || 100)}>
                        {result.marks_obtained} / {result.schedule?.max_marks || 100}
                      </Badge>
                      <div className="text-sm text-muted-foreground min-w-[60px] text-right">
                        {((result.marks_obtained / (result.schedule?.max_marks || 100)) * 100).toFixed(1)}%
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-8 text-muted-foreground">No exam results yet</div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="quizzes">
          <Card>
            <CardHeader>
              <CardTitle>Quiz Results</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {grades?.quizAttempts?.length > 0 ? (
                grades.quizAttempts.map((attempt: any) => (
                  <div
                    key={attempt.id}
                    className="flex items-center justify-between p-4 rounded-lg border hover:bg-muted/50 transition-colors"
                  >
                    <div className="space-y-1">
                      <div className="font-medium">{attempt.quiz?.title}</div>
                      <div className="text-sm text-muted-foreground">
                        {attempt.quiz?.course?.subject?.name}
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <Badge className={getScoreColor(attempt.total_score || 0, attempt.max_score || 1)}>
                        {attempt.total_score} / {attempt.max_score}
                      </Badge>
                      <div className="text-sm text-muted-foreground min-w-[60px] text-right">
                        {attempt.percentage?.toFixed(1)}%
                      </div>
                      <Badge variant={attempt.passed ? 'default' : 'destructive'}>
                        {attempt.passed ? 'Passed' : 'Failed'}
                      </Badge>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-8 text-muted-foreground">No quiz attempts yet</div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="assignments">
          <Card>
            <CardHeader>
              <CardTitle>Assignment Submissions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {grades?.assignmentSubmissions?.length > 0 ? (
                grades.assignmentSubmissions.map((sub: any) => (
                  <div
                    key={sub.id}
                    className="flex items-center justify-between p-4 rounded-lg border hover:bg-muted/50 transition-colors"
                  >
                    <div className="space-y-1">
                      <div className="font-medium">{sub.assignment?.title}</div>
                      <div className="text-sm text-muted-foreground">
                        {sub.assignment?.course?.subject?.name}
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      {sub.status === 'graded' ? (
                        <>
                          <Badge className={getScoreColor(sub.marks || 0, sub.assignment?.max_marks || 100)}>
                            {sub.marks} / {sub.assignment?.max_marks || 100}
                          </Badge>
                          <div className="text-sm text-muted-foreground min-w-[60px] text-right">
                            {((sub.marks / (sub.assignment?.max_marks || 100)) * 100).toFixed(1)}%
                          </div>
                        </>
                      ) : (
                        <Badge variant="secondary">{sub.status}</Badge>
                      )}
                      {sub.is_late && (
                        <Badge variant="destructive">Late</Badge>
                      )}
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-8 text-muted-foreground">No assignment submissions yet</div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
