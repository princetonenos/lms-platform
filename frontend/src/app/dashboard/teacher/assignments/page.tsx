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
import { toast } from 'sonner';
import { DataTable } from '@/components/shared/data-table';
import { assessmentApi } from '@/lib/api/assessment';
import { learningApi } from '@/lib/api/learning';
import { useAuthStore } from '@/store/auth-store';
import { Calendar, ClipboardList, Plus, Users } from 'lucide-react';

export default function TeacherAssignmentsPage() {
  const router = useRouter();
  const { user } = useAuthStore();
  const [assignments, setAssignments] = useState<any[]>([]);
  const [courses, setCourses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    instructions: '',
    courseId: '',
    dueDate: '',
    maxMarks: '',
    submissionType: 'file',
    allowLateSubmission: false,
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
      const [assignmentsRes, coursesRes] = await Promise.all([
        assessmentApi.getAssignments(),
        learningApi.getCourses(),
      ]);
      setAssignments(assignmentsRes || []);
      setCourses(coursesRes || []);
    } catch (err) {
      toast.error('Failed to load assignments');
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await assessmentApi.createAssignment({
        course_id: formData.courseId,
        title: formData.title,
        description: formData.description,
        instructions: formData.instructions,
        due_date: formData.dueDate ? new Date(formData.dueDate).toISOString() : undefined,
        max_marks: parseInt(formData.maxMarks) || undefined,
        submission_type: formData.submissionType,
        allow_late_submission: formData.allowLateSubmission,
      });
      toast.success('Assignment created successfully');
      setDialogOpen(false);
      setFormData({
        title: '', description: '', instructions: '', courseId: '',
        dueDate: '', maxMarks: '', submissionType: 'file', allowLateSubmission: false,
      });
      loadData();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to create assignment');
    }
  };

  const columns = [
    {
      key: 'title',
      header: 'Title',
      render: (row: any) => (
        <div className="flex items-center gap-2">
          <ClipboardList className="h-4 w-4 text-primary" />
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
      key: 'due_date',
      header: 'Due Date',
      render: (row: any) => row.due_date ? (
        <div className="flex items-center gap-1 text-muted-foreground">
          <Calendar className="h-3.5 w-3.5" />
          {new Date(row.due_date).toLocaleDateString()}
        </div>
      ) : (
        <span className="text-muted-foreground italic">No deadline</span>
      ),
      sortable: true,
    },
    {
      key: 'submissions',
      header: 'Submissions',
      render: (row: any) => (
        <div className="flex items-center gap-1 text-muted-foreground">
          <Users className="h-3.5 w-3.5" />
          {row._count?.submissions || 0}
        </div>
      ),
    },
    {
      key: 'max_marks',
      header: 'Max Marks',
      render: (row: any) => row.max_marks || '—',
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
          <h1 className="text-3xl font-bold tracking-tight">Assignments</h1>
          <p className="text-muted-foreground">Create and manage assignments for your courses</p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              New Assignment
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[600px]">
            <DialogHeader>
              <DialogTitle>Create New Assignment</DialogTitle>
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
              <div className="space-y-2">
                <Label htmlFor="instructions">Instructions</Label>
                <Textarea
                  id="instructions"
                  value={formData.instructions}
                  onChange={(e) => setFormData({ ...formData, instructions: e.target.value })}
                  rows={3}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="dueDate">Due Date</Label>
                  <Input
                    id="dueDate"
                    type="datetime-local"
                    value={formData.dueDate}
                    onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="maxMarks">Max Marks</Label>
                  <Input
                    id="maxMarks"
                    type="number"
                    value={formData.maxMarks}
                    onChange={(e) => setFormData({ ...formData, maxMarks: e.target.value })}
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="submissionType">Submission Type</Label>
                  <Select
                    value={formData.submissionType}
                    onValueChange={(v) => setFormData({ ...formData, submissionType: v })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="file">File Upload</SelectItem>
                      <SelectItem value="text">Text Entry</SelectItem>
                      <SelectItem value="link">External Link</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <Button type="submit" className="w-full">Create Assignment</Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All Assignments</CardTitle>
        </CardHeader>
        <CardContent>
          <DataTable
            columns={columns}
            data={assignments}
            keyExtractor={(row) => row.id}
            searchKeys={['title']}
            actions={(row) => [
              { label: 'View Submissions', onClick: () => router.push(`/dashboard/teacher/assignments/${row.id}`) },
              { label: 'Edit', onClick: () => toast.info('Edit feature coming soon') },
            ]}
          />
        </CardContent>
      </Card>
    </div>
  );
}
