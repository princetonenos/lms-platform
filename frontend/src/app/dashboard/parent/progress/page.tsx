'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { assessmentApi } from '@/lib/api/assessment';
import { useAuthStore } from '@/store/auth-store';
import { BarChart3, BookOpen, GraduationCap, TrendingUp, Award } from 'lucide-react';

export default function ParentProgressPage() {
  const router = useRouter();
  const { user } = useAuthStore();
  const [children, setChildren] = useState<any[]>([]);
  const [selectedChild, setSelectedChild] = useState('');
  const [gradebook, setGradebook] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user?.primary_role !== 'parent') {
      router.push('/dashboard');
      return;
    }
    // Mock children for demo - in real app fetch from parent API
    const mockChildren = [
      { id: '1', name: 'John Doe', class: 'Form 1A', rollNumber: 'F1A-001' },
      { id: '2', name: 'Jane Doe', class: 'Form 2B', rollNumber: 'F2B-012' },
    ];
    setChildren(mockChildren);
    if (mockChildren.length > 0) {
      setSelectedChild(mockChildren[0].id);
      loadGradebook(mockChildren[0].id);
    } else {
      setLoading(false);
    }
  }, [user, router]);

  const loadGradebook = async (studentId: string) => {
    try {
      setLoading(true);
      const res = await assessmentApi.getStudentGrades(studentId);
      setGradebook(res);
    } catch (err) {
      toast.error('Failed to load gradebook');
    } finally {
      setLoading(false);
    }
  };

  const handleChildChange = (childId: string) => {
    setSelectedChild(childId);
    loadGradebook(childId);
  };

  const selectedChildData = children.find((c) => c.id === selectedChild);

  const grades = gradebook?.grades || [];
  const averageGrade = grades.length > 0
    ? grades.reduce((sum: number, g: any) => sum + (g.score || 0), 0) / grades.length
    : 0;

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
          <h1 className="text-3xl font-bold tracking-tight">Progress</h1>
          <p className="text-muted-foreground">Track your children's academic performance</p>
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
              <GraduationCap className="h-8 w-8 text-primary" />
            </div>
            <div>
              <h2 className="text-xl font-bold">{selectedChildData.name}</h2>
              <p className="text-muted-foreground">{selectedChildData.class} • Roll: {selectedChildData.rollNumber}</p>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Average Grade</CardTitle>
            <BarChart3 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{averageGrade.toFixed(1)}%</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Subjects</CardTitle>
            <BookOpen className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{grades.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Highest Grade</CardTitle>
            <TrendingUp className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {grades.length > 0 ? Math.max(...grades.map((g: any) => g.score || 0)).toFixed(0) : 0}%
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Rank</CardTitle>
            <Award className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">—</div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Subject Grades</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {grades.map((grade: any, i: number) => (
            <div key={i} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
              <div className="flex items-center gap-3">
                <div className="bg-primary/10 p-2 rounded-md">
                  <BookOpen className="h-4 w-4 text-primary" />
                </div>
                <div>
                  <div className="font-medium">{grade.subject?.name || grade.assignment?.title || 'Subject'}</div>
                  <div className="text-sm text-muted-foreground">{grade.term?.name || 'Current Term'}</div>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="text-right">
                  <div className="text-lg font-bold">{grade.score || 0}%</div>
                  <div className="text-xs text-muted-foreground">{grade.letterGrade || '—'}</div>
                </div>
                <Badge
                  variant={grade.score >= 70 ? 'default' : grade.score >= 50 ? 'secondary' : 'destructive'}
                >
                  {grade.score >= 70 ? 'Excellent' : grade.score >= 50 ? 'Pass' : 'Needs Work'}
                </Badge>
              </div>
            </div>
          ))}
          {grades.length === 0 && (
            <div className="text-center py-12 text-muted-foreground">
              <BarChart3 className="h-12 w-12 mx-auto mb-4" />
              <p>No grade data available yet</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
