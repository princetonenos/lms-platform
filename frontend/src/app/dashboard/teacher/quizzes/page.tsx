'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { toast } from 'sonner';
import { DataTable } from '@/components/shared/data-table';
import { assessmentApi } from '@/lib/api/assessment';
import { learningApi } from '@/lib/api/learning';
import { useAuthStore } from '@/store/auth-store';
import { HelpCircle, Plus, Timer, Users } from 'lucide-react';

export default function TeacherQuizzesPage() {
  const router = useRouter();
  const { user } = useAuthStore();
  const [quizzes, setQuizzes] = useState<any[]>([]);
  const [courses, setCourses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    courseId: '',
    timeLimitMin: '',
    maxAttempts: '1',
    passingScore: '',
    shuffleQuestions: true,
    showCorrectAnswers: false,
    dueDate: '',
  });

  useEffect(() => {
    if (user?.primary_role !== 'teacher') {
      router.push('/dashboard');
      return;
    }
    loadData();
  }, [user, router]);

  const loadData = async () => {
    try {
      setLoading(true);
      const [quizzesRes, coursesRes] = await Promise.all([
        assessmentApi.getQuizzes(),
        learningApi.getCourses(),
      ]);
      setQuizzes(quizzesRes || []);
      setCourses(coursesRes || []);
    } catch (err) {
      toast.error('Failed to load quizzes');
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await assessmentApi.createQuiz({
        course_id: formData.courseId,
        title: formData.title,
        description: formData.description,
        time_limit_min: parseInt(formData.timeLimitMin) || undefined,
        max_attempts: parseInt(formData.maxAttempts) || 1,
        passing_score: parseInt(formData.passingScore) || undefined,
        shuffle_questions: formData.shuffleQuestions,
        show_correct_answers: formData.showCorrectAnswers,
        due_date: formData.dueDate ? new Date(formData.dueDate).toISOString() : undefined,
        questions: [],
      });
      toast.success('Quiz created successfully');
      setDialogOpen(false);
      setFormData({
        title: '', description: '', courseId: '', timeLimitMin: '',
        maxAttempts: '1', passingScore: '', shuffleQuestions: true,
        showCorrectAnswers: false, dueDate: '',
      });
      loadData();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to create quiz');
    }
  };

  const columns = [
    {
      key: 'title',
      header: 'Title',
      render: (row: any) => (
        <div className="flex items-center gap-2">
          <HelpCircle className="h-4 w-4 text-primary" />
          <span className="font-medium">{row.title}</span>
        </div>
      ),
      sortable: true,
    },
    {
      key: 'course',
      header: 'Course',
      render: (row: any) => row.course?.title || '—',
    },
    {
      key: 'questions',
      header: 'Questions',
      render: (row: any) => row._count?.questions || 0,
    },
    {
      key: 'attempts',
      header: 'Attempts',
      render: (row: any) => (
        <div className="flex items-center gap-1 text-muted-foreground">
          <Users className="h-3.5 w-3.5" />
          {row._count?.attempts || 0}
        </div>
      ),
    },
    {
      key: 'time_limit',
      header: 'Time Limit',
      render: (row: any) => row.time_limit_min ? (
        <div className="flex items-center gap-1 text-muted-foreground">
          <Timer className="h-3.5 w-3.5" />
          {row.time_limit_min} min
        </div>
      ) : (
        <span className="text-muted-foreground italic">No limit</span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (row: any) => (
        <Badge variant={row.status === 'published' ? 'default' : 'secondary'}>
          {row.status}
        </Badge>
      ),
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
          <h1 className="text-3xl font-bold tracking-tight">Quizzes</h1>
          <p className="text-muted-foreground">Create and manage quizzes for your courses</p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              New Quiz
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[600px]">
            <DialogHeader>
              <DialogTitle>Create New Quiz</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleCreate} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="title">Title *</Label>
                <Input
                  id="title"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="course">Course *</Label>
                <Select
                  value={formData.courseId}
                  onValueChange={(v) => setFormData({ ...formData, courseId: v })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select course" />
                  </SelectTrigger>
                  <SelectContent>
                    {courses.map((course) => (
                      <SelectItem key={course.id} value={course.id}>{course.title}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows={2}
                />
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="timeLimit">Time Limit (min)</Label>
                  <Input
                    id="timeLimit"
                    type="number"
                    value={formData.timeLimitMin}
                    onChange={(e) => setFormData({ ...formData, timeLimitMin: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="maxAttempts">Max Attempts</Label>
                  <Input
                    id="maxAttempts"
                    type="number"
                    value={formData.maxAttempts}
                    onChange={(e) => setFormData({ ...formData, maxAttempts: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="passingScore">Passing Score %</Label>
                  <Input
                    id="passingScore"
                    type="number"
                    value={formData.passingScore}
                    onChange={(e) => setFormData({ ...formData, passingScore: e.target.value })}
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="flex items-center justify-between rounded-lg border p-3">
                  <div className="space-y-0.5">
                    <Label className="text-base">Shuffle Questions</Label>
                    <p className="text-sm text-muted-foreground">Randomize question order</p>
                  </div>
                  <Switch
                    checked={formData.shuffleQuestions}
                    onCheckedChange={(v) => setFormData({ ...formData, shuffleQuestions: v })}
                  />
                </div>
                <div className="flex items-center justify-between rounded-lg border p-3">
                  <div className="space-y-0.5">
                    <Label className="text-base">Show Correct Answers</Label>
                    <p className="text-sm text-muted-foreground">Reveal answers after submission</p>
                  </div>
                  <Switch
                    checked={formData.showCorrectAnswers}
                    onCheckedChange={(v) => setFormData({ ...formData, showCorrectAnswers: v })}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="dueDate">Due Date</Label>
                <Input
                  id="dueDate"
                  type="datetime-local"
                  value={formData.dueDate}
                  onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                />
              </div>
              <Button type="submit" className="w-full">Create Quiz</Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All Quizzes</CardTitle>
        </CardHeader>
        <CardContent>
          <DataTable
            columns={columns}
            data={quizzes}
            keyExtractor={(row) => row.id}
            searchKeys={['title']}
            actions={(row) => [
              { label: 'Edit Questions', onClick: () => router.push(`/dashboard/teacher/quizzes/${row.id}`) },
              { label: 'View Results', onClick: () => toast.info('Results view coming soon') },
            ]}
          />
        </CardContent>
      </Card>
    </div>
  );
}
