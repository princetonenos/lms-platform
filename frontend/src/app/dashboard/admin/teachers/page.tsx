'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { DataTable } from '@/components/shared/data-table';
import { usersApi } from '@/lib/api/users';
import { useAuthStore } from '@/store/auth-store';
import { Mail, Phone, Plus, UserCircle } from 'lucide-react';

export default function AdminTeachersPage() {
  const router = useRouter();
  const { user } = useAuthStore();
  const [teachers, setTeachers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    firstName: '',
    lastName: '',
    phone: '',
    employeeId: '',
    specialization: '',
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
      const res = await usersApi.getTeachers();
      setTeachers(res || []);
    } catch (err) {
      toast.error('Failed to load teachers');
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
        role: 'teacher',
        employee_id: formData.employeeId,
        specialization: formData.specialization,
      });
      toast.success('Teacher invited successfully');
      setDialogOpen(false);
      setFormData({ email: '', firstName: '', lastName: '', phone: '', employeeId: '', specialization: '' });
      loadData();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to invite teacher');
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
      key: 'phone',
      header: 'Phone',
      render: (row: any) => row.user?.profile?.phone ? (
        <div className="flex items-center gap-1 text-muted-foreground">
          <Phone className="h-3.5 w-3.5" />
          {row.user?.profile?.phone}
        </div>
      ) : (
        <span className="text-muted-foreground italic">Not provided</span>
      ),
    },
    {
      key: 'employee_id',
      header: 'Employee ID',
      sortable: true,
    },
    {
      key: 'specialization',
      header: 'Specialization',
      render: (row: any) => row.specialization || <span className="text-muted-foreground italic">—</span>,
    },
    {
      key: 'joining_date',
      header: 'Joined',
      render: (row: any) => row.joining_date ? new Date(row.joining_date).toLocaleDateString() : '—',
      sortable: true,
    },
    {
      key: 'status',
      header: 'Status',
      render: (row: any) => (
        <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
          row.employment_status === 'active' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
        }`}>
          {row.employment_status}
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
          <h1 className="text-3xl font-bold tracking-tight">Teachers</h1>
          <p className="text-muted-foreground">Manage teaching staff and their assignments</p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Invite Teacher
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle>Invite New Teacher</DialogTitle>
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
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="employeeId">Employee ID</Label>
                  <Input
                    id="employeeId"
                    value={formData.employeeId}
                    onChange={(e) => setFormData({ ...formData, employeeId: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="specialization">Specialization</Label>
                  <Input
                    id="specialization"
                    value={formData.specialization}
                    onChange={(e) => setFormData({ ...formData, specialization: e.target.value })}
                  />
                </div>
              </div>
              <Button type="submit" className="w-full">Send Invitation</Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All Teachers</CardTitle>
        </CardHeader>
        <CardContent>
          <DataTable
            columns={columns}
            data={teachers}
            keyExtractor={(row) => row.id}
            searchKeys={['employee_id', 'specialization']}
            actions={(row) => [
              { label: 'View Profile', onClick: () => router.push(`/dashboard/admin/teachers/${row.id}`) },
              { label: 'Edit', onClick: () => toast.info('Edit feature coming soon') },
            ]}
          />
        </CardContent>
      </Card>
    </div>
  );
}
