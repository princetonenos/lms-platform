'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { learningApi } from '@/lib/api/learning';
import { useAuthStore } from '@/store/auth-store';
import { BookOpen, Clock, Play, CheckCircle, Lock } from 'lucide-react';

export default function StudentCoursesPage() {
  const router = useRouter();
  const { user } = useAuthStore();
  const [courses, setCourses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user?.primary_role !== 'student') {
      router.push('/dashboard');
      return;
    }
    loadCourses();
  }, [user, router]);

  const loadCourses = async () => {
    try {
      setLoading(true);
      const res = await learningApi.getCourses();
      setCourses(res || []);
    } catch (err) {
      toast.error('Failed to load courses');
    } finally {
      setLoading(false);
    }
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
        <h1 className="text-3xl font-bold tracking-tight">My Courses</h1>
        <p className="text-muted-foreground">Continue learning from where you left off</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {courses.map((course) => (
          <Card key={course.id} className="flex flex-col">
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between">
                <div className="space-y-1">
                  <CardTitle className="text-lg">{course.title}</CardTitle>
                  <CardDescription>{course.subject?.name || 'General'} · {course.class?.name}</CardDescription>
                </div>
                <Badge variant={course.status === 'published' ? 'default' : 'secondary'}>
                  {course.status}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="flex-1 space-y-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Progress</span>
                  <span className="font-medium">{course.progress || 0}%</span>
                </div>
                <Progress value={course.progress || 0} className="h-2" />
              </div>

              <div className="flex items-center gap-4 text-sm text-muted-foreground">
                <div className="flex items-center gap-1">
                  <BookOpen className="h-4 w-4" />
                  {course._count?.modules || 0} modules
                </div>
                <div className="flex items-center gap-1">
                  <Clock className="h-4 w-4" />
                  {course._count?.lessons || 0} lessons
                </div>
              </div>

              <Button
                className="w-full"
                onClick={() => router.push(`/dashboard/student/courses/${course.id}`)}
              >
                {course.progress > 0 ? (
                  <>
                    <Play className="mr-2 h-4 w-4" />
                    Continue Learning
                  </>
                ) : (
                  <>
                    <BookOpen className="mr-2 h-4 w-4" />
                    Start Course
                  </>
                )}
              </Button>
            </CardContent>
          </Card>
        ))}

        {courses.length === 0 && (
          <Card className="col-span-full">
            <CardContent className="flex flex-col items-center justify-center py-12">
              <BookOpen className="h-12 w-12 text-muted-foreground mb-4" />
              <p className="text-lg font-medium">No courses yet</p>
              <p className="text-muted-foreground">You haven't been enrolled in any courses</p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
