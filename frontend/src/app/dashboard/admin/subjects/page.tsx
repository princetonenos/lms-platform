'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';
import { DataTable } from '@/components/shared/data-table';
import { academicApi } from '@/lib/api/academic';
import { useAuthStore } from '@/store/auth-store';
import { BookOpen, Plus } from 'lucide-react';

export default function AdminSubjectsPage() {
  const router = useRouter();
  const { user } = useAuthStore();
  const [subjects, setSubjects] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    code: '',
    description: '',
    category: '',
  });

  useEffect(() => {
    if (user?.primary_role !== 'institution_admin') {
      router.push('/dashboard');
      return;
    }
    loadData();
  }, [user, router]);

  const loadData = async () => {
    try {
      setLoading(true);
      const res = await academicApi.getSubjects();
      setSubjects(res || []);
    } catch (err) {
      toast.error('Failed to load subjects');
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await academicApi.createSubject({
        name: formData.name,
        code: formData.code,
        description: formData.description,
        category: formData.category,
      });
      toast.success('Subject created successfully');
      setDialogOpen(false);
      setFormData({ name: '', code: '', description: '', category: '' });
      loadData();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to create subject');
    }
  };

  const columns = [
    {
      key: 'name',
      header: 'Subject Name',
      render: (row: any) => (
        <div className="flex items-center gap-2">
          <BookOpen className="h-4 w-4 text-primary" />
          <span className="font-medium">{row.name}</span>
        </div>
      ),
      sortable: true,
    },
    { key: 'code', header: 'Code', sortable: true },
    {
      key: 'category',
      header: 'Category',
      render: (row: any) => row.category || <span className="text-muted-foreground italic">Uncategorized</span>,
    },
    {
      key: 'description',
      header: 'Description',
      render: (row: any) => row.description ? (
        <span className="text-muted-foreground text-sm truncate max-w-[200px]">{row.description}</span>
      ) : (
        <span className="text-muted-foreground italic">No description</span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (row: any) => (
        <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
          row.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
        }`}>
          {row.status}
        </span>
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
          <h1 className="text-3xl font-bold tracking-tight">Subjects</h1>
          <p className="text-muted-foreground">Manage academic subjects offered at your institution</p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Add Subject
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle>Create New Subject</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleCreate} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Subject Name *</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g., Mathematics"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="code">Subject Code *</Label>
                <Input
                  id="code"
                  value={formData.code}
                  onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                  placeholder="e.g., MATH-101"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="category">Category</Label>
                <Input
                  id="category"
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  placeholder="e.g., Science, Arts"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows={3}
                />
              </div>
              <Button type="submit" className="w-full">Create Subject</Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All Subjects</CardTitle>
        </CardHeader>
        <CardContent>
          <DataTable
            columns={columns}
            data={subjects}
            keyExtractor={(row) => row.id}
            searchKeys={['name', 'code', 'category']}
            actions={(row) => [
              { label: 'View Details', onClick: () => router.push(`/dashboard/admin/subjects/${row.id}`) },
              { label: 'Edit', onClick: () => toast.info('Edit feature coming soon') },
            ]}
          />
        </CardContent>
      </Card>
    </div>
  );
}
