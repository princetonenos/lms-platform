'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';
import { DataTable } from '@/components/shared/data-table';
import { usersApi } from '@/lib/api/users';
import { academicApi } from '@/lib/api/academic';
import { useAuthStore } from '@/store/auth-store';
import { BookOpen, Calendar, Mail, Plus, UserCircle } from 'lucide-react';

export default function AdminStudentsPage() {
  const router = useRouter();
  const { user } = useAuthStore();
  const [students, setStudents] = useState<any[]>([]);
  const [classes, setClasses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    firstName: '',
    lastName: '',
    phone: '',
    admissionNumber: '',
    classId: '',
    dateOfBirth: '',
    gender: '',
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
      const [studentsRes, classesRes] = await Promise.all([
        usersApi.getStudents(),
        academicApi.getClasses(),
      ]);
      setStudents(studentsRes || []);
      setClasses(classesRes || []);
    } catch (err) {
      toast.error('Failed to load students');
    } finally {
      setLoading(false);
    }
  };

  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await usersApi.inviteUser({
        email: formData.email,
        first_name: formData.firstName,
        last_name: formData.lastName,
        phone: formData.phone,
        role: 'student',
        admission_number: formData.admissionNumber,
        class_id: formData.classId,
        date_of_birth: formData.dateOfBirth,
        gender: formData.gender,
      });
      toast.success('Student invited successfully');
      setDialogOpen(false);
      setFormData({ email: '', firstName: '', lastName: '', phone: '', admissionNumber: '', classId: '', dateOfBirth: '', gender: '' });
      loadData();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to invite student');
    }
  };

  const columns = [
    {
      key: 'name',
      header: 'Name',
      render: (row: any) => (
        <div className="flex items-center gap-2">
          <UserCircle className="h-4 w-4 text-primary" />
          <span className="font-medium">{row.user?.profile?.first_name} {row.user?.profile?.last_name}</span>
        </div>
      ),
      sortable: true,
    },
    {
      key: 'admission_number',
      header: 'Admission #',
      sortable: true,
    },
    {
      key: 'class',
      header: 'Class',
      render: (row: any) => row.class?.name ? (
        <div className="flex items-center gap-1 text-muted-foreground">
          <BookOpen className="h-3.5 w-3.5" />
          {row.class?.name}
        </div>
      ) : (
        <span className="text-muted-foreground italic">Unassigned</span>
      ),
    },
    {
      key: 'gender',
      header: 'Gender',
      render: (row: any) => row.user?.profile?.gender || '—',
    },
    {
      key: 'date_of_birth',
      header: 'Date of Birth',
      render: (row: any) => row.user?.profile?.date_of_birth ? (
        <div className="flex items-center gap-1 text-muted-foreground">
          <Calendar className="h-3.5 w-3.5" />
          {new Date(row.user?.profile?.date_of_birth).toLocaleDateString()}
        </div>
      ) : (
        '—'
      ),
    },
    {
      key: 'email',
      header: 'Email',
      render: (row: any) => (
        <div className="flex items-center gap-1 text-muted-foreground">
          <Mail className="h-3.5 w-3.5" />
          {row.user?.email}
        </div>
      ),
    },
    {
      key: 'enrollment_status',
      header: 'Status',
      render: (row: any) => (
        <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
          row.enrollment_status === 'active' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
        }`}>
          {row.enrollment_status}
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
          <h1 className="text-3xl font-bold tracking-tight">Students</h1>
          <p className="text-muted-foreground">Manage enrolled students and their classes</p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Add Student
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[600px]">
            <DialogHeader>
              <DialogTitle>Add New Student</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleInvite} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="firstName">First Name *</Label>
                  <Input
                    id="firstName"
                    value={formData.firstName}
                    onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="lastName">Last Name *</Label>
                  <Input
                    id="lastName"
                    value={formData.lastName}
                    onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                    required
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="email">Email *</Label>
                  <Input
                    id="email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone">Phone</Label>
                  <Input
                    id="phone"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="admissionNumber">Admission Number *</Label>
                  <Input
                    id="admissionNumber"
                    value={formData.admissionNumber}
                    onChange={(e) => setFormData({ ...formData, admissionNumber: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="classId">Class *</Label>
                  <Select
                    value={formData.classId}
                    onValueChange={(v) => setFormData({ ...formData, classId: v })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select class" />
                    </SelectTrigger>
                    <SelectContent>
                      {classes.map((cls) => (
                        <SelectItem key={cls.id} value={cls.id}>{cls.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="dateOfBirth">Date of Birth</Label>
                  <Input
                    id="dateOfBirth"
                    type="date"
                    value={formData.dateOfBirth}
                    onChange={(e) => setFormData({ ...formData, dateOfBirth: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="gender">Gender</Label>
                  <Select
                    value={formData.gender}
                    onValueChange={(v) => setFormData({ ...formData, gender: v })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select gender" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="male">Male</SelectItem>
                      <SelectItem value="female">Female</SelectItem>
                      <SelectItem value="other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <Button type="submit" className="w-full">Add Student</Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All Students</CardTitle>
        </CardHeader>
        <CardContent>
          <DataTable
            columns={columns}
            data={students}
            keyExtractor={(row) => row.id}
            searchKeys={['admission_number', 'user.email']}
            actions={(row) => [
              { label: 'View Profile', onClick: () => router.push(`/dashboard/admin/students/${row.id}`) },
              { label: 'Edit', onClick: () => toast.info('Edit feature coming soon') },
            ]}
          />
        </CardContent>
      </Card>
    </div>
  );
}
