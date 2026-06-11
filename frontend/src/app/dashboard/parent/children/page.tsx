'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { toast } from 'sonner';
import { useAuthStore } from '@/store/auth-store';
import { BookOpen, Calendar, GraduationCap, TrendingUp, UserCircle } from 'lucide-react';

export default function ParentChildrenPage() {
  const router = useRouter();
  const { user } = useAuthStore();
  const [children, setChildren] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user?.primary_role !== 'parent') {
      router.push('/dashboard');
      return;
    }
    loadChildren();
  }, [user, router]);

  const loadChildren = async () => {
    try {
      setLoading(true);
      // In a real app, fetch parent's children from API
      // For now, using mock data based on parent profile
      setChildren([
        {
          id: '1',
          name: 'Alex Johnson',
          class: 'Form 3A',
          admissionNumber: 'STU-2024-001',
          enrollmentStatus: 'active',
          attendance: 92,
          averageGrade: 78.5,
          coursesEnrolled: 6,
          assignmentsPending: 3,
          upcomingExams: 2,
        },
        {
          id: '2',
          name: 'Sarah Johnson',
          class: 'Form 1B',
          admissionNumber: 'STU-2024-045',
          enrollmentStatus: 'active',
          attendance: 96,
          averageGrade: 85.2,
          coursesEnrolled: 7,
          assignmentsPending: 1,
          upcomingExams: 1,
        },
      ]);
    } catch (err) {
      toast.error('Failed to load children data');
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
        <h1 className="text-3xl font-bold tracking-tight">My Children</h1>
        <p className="text-muted-foreground">Monitor your children's academic progress and activities</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {children.map((child) => (
          <Card key={child.id} className="flex flex-col">
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                    <UserCircle className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <CardTitle className="text-lg">{child.name}</CardTitle>
                    <CardDescription>{child.admissionNumber} · {child.class}</CardDescription>
                  </div>
                </div>
                <Badge variant={child.enrollmentStatus === 'active' ? 'default' : 'secondary'}>
                  {child.enrollmentStatus}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="flex-1 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <div className="text-sm text-muted-foreground">Attendance</div>
                  <div className="flex items-center gap-2">
                    <Progress value={child.attendance} className="h-2 flex-1" />
                    <span className="text-sm font-medium">{child.attendance}%</span>
                  </div>
                </div>
                <div className="space-y-1">
                  <div className="text-sm text-muted-foreground">Average Grade</div>
                  <div className="flex items-center gap-2">
                    <Progress value={child.averageGrade} className="h-2 flex-1" />
                    <span className="text-sm font-medium">{child.averageGrade}%</span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="rounded-lg bg-muted p-2">
                  <div className="text-lg font-bold">{child.coursesEnrolled}</div>
                  <div className="text-xs text-muted-foreground">Courses</div>
                </div>
                <div className="rounded-lg bg-muted p-2">
                  <div className="text-lg font-bold">{child.assignmentsPending}</div>
                  <div className="text-xs text-muted-foreground">Pending</div>
                </div>
                <div className="rounded-lg bg-muted p-2">
                  <div className="text-lg font-bold">{child.upcomingExams}</div>
                  <div className="text-xs text-muted-foreground">Exams</div>
                </div>
              </div>

              <Tabs defaultValue="grades" className="w-full">
                <TabsList className="grid w-full grid-cols-3">
                  <TabsTrigger value="grades">Grades</TabsTrigger>
                  <TabsTrigger value="attendance">Attendance</TabsTrigger>
                  <TabsTrigger value="activities">Activities</TabsTrigger>
                </TabsList>
                <TabsContent value="grades" className="space-y-2">
                  <div className="flex items-center justify-between p-2 rounded-lg border">
                    <div className="flex items-center gap-2">
                      <BookOpen className="h-4 w-4 text-primary" />
                      <span className="text-sm">Mathematics</span>
                    </div>
                    <Badge className="bg-green-100 text-green-800">82/100</Badge>
                  </div>
                  <div className="flex items-center justify-between p-2 rounded-lg border">
                    <div className="flex items-center gap-2">
                      <BookOpen className="h-4 w-4 text-primary" />
                      <span className="text-sm">English</span>
                    </div>
                    <Badge className="bg-green-100 text-green-800">88/100</Badge>
                  </div>
                  <div className="flex items-center justify-between p-2 rounded-lg border">
                    <div className="flex items-center gap-2">
                      <BookOpen className="h-4 w-4 text-primary" />
                      <span className="text-sm">Science</span>
                    </div>
                    <Badge className="bg-yellow-100 text-yellow-800">65/100</Badge>
                  </div>
                </TabsContent>
                <TabsContent value="attendance">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between p-2 rounded-lg border">
                      <div className="flex items-center gap-2">
                        <Calendar className="h-4 w-4 text-primary" />
                        <span className="text-sm">This Week</span>
                      </div>
                      <Badge variant="default">5/5 days</Badge>
                    </div>
                    <div className="flex items-center justify-between p-2 rounded-lg border">
                      <div className="flex items-center gap-2">
                        <Calendar className="h-4 w-4 text-primary" />
                        <span className="text-sm">This Month</span>
                      </div>
                      <Badge variant="default">18/20 days</Badge>
                    </div>
                  </div>
                </TabsContent>
                <TabsContent value="activities">
                  <div className="text-center py-4 text-muted-foreground text-sm">
                    Recent activities will appear here
                  </div>
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
