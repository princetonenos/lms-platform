'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { DataTable } from '@/components/shared/data-table';
import { useAuthStore } from '@/store/auth-store';
import { Building2, Globe, Mail, Phone, Plus, Users } from 'lucide-react';

export default function SuperAdminInstitutionsPage() {
  const router = useRouter();
  const { user } = useAuthStore();
  const [institutions, setInstitutions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    code: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    country: '',
    website: '',
    type: 'school',
    subscriptionPlan: 'basic',
  });

  useEffect(() => {
    if (user?.primary_role !== 'super_admin') {
      router.push('/dashboard');
      return;
    }
    loadData();
  }, [user, router]);

  const loadData = async () => {
    try {
      setLoading(true);
      // In production: fetch from /institutions endpoint
      // For now using mock data to show the UI
      setInstitutions([
        {
          id: '1',
          name: 'Springfield High School',
          code: 'SHS-001',
          email: 'admin@springfield.edu',
          phone: '+1-555-0101',
          city: 'Springfield',
          country: 'USA',
          website: 'https://springfield.edu',
          type: 'school',
          subscription_plan: 'premium',
          status: 'active',
          total_students: 1250,
          total_teachers: 85,
          created_at: '2024-01-15T08:00:00Z',
        },
        {
          id: '2',
          name: 'Riverside Academy',
          code: 'RA-002',
          email: 'info@riverside.edu',
          phone: '+1-555-0202',
          city: 'Riverside',
          country: 'USA',
          website: 'https://riverside.edu',
          type: 'school',
          subscription_plan: 'basic',
          status: 'active',
          total_students: 680,
          total_teachers: 42,
          created_at: '2024-03-20T10:00:00Z',
        },
        {
          id: '3',
          name: 'Oakridge College',
          code: 'OC-003',
          email: 'contact@oakridge.edu',
          phone: '+44-20-7946-0958',
          city: 'London',
          country: 'UK',
          website: 'https://oakridge.edu',
          type: 'college',
          subscription_plan: 'enterprise',
          status: 'trial',
          total_students: 3200,
          total_teachers: 210,
          created_at: '2024-05-10T14:00:00Z',
        },
      ]);
    } catch (err) {
      toast.error('Failed to load institutions');
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    toast.success('Institution created successfully (demo)');
    setDialogOpen(false);
    loadData();
  };

  const columns = [
    {
      key: 'name',
      header: 'Institution',
      render: (row: any) => (
        <div className="flex items-center gap-2">
          <Building2 className="h-4 w-4 text-primary" />
          <div>
            <div className="font-medium">{row.name}</div>
            <div className="text-xs text-muted-foreground">{row.code}</div>
          </div>
        </div>
      ),
      sortable: true,
    },
    {
      key: 'location',
      header: 'Location',
      render: (row: any) => (
        <div className="flex items-center gap-1 text-muted-foreground">
          <Globe className="h-3.5 w-3.5" />
          {row.city}, {row.country}
        </div>
      ),
    },
    {
      key: 'contact',
      header: 'Contact',
      render: (row: any) => (
        <div className="space-y-0.5 text-sm text-muted-foreground">
          <div className="flex items-center gap-1">
            <Mail className="h-3 w-3" />
            {row.email}
          </div>
          <div className="flex items-center gap-1">
            <Phone className="h-3 w-3" />
            {row.phone}
          </div>
        </div>
      ),
    },
    {
      key: 'users',
      header: 'Users',
      render: (row: any) => (
        <div className="flex items-center gap-3 text-sm text-muted-foreground">
          <div className="flex items-center gap-1">
            <Users className="h-3.5 w-3.5" />
            {row.total_students} students
          </div>
          <div className="flex items-center gap-1">
            <Users className="h-3.5 w-3.5" />
            {row.total_teachers} teachers
          </div>
        </div>
      ),
    },
    {
      key: 'plan',
      header: 'Plan',
      render: (row: any) => (
        <Badge variant={
          row.subscription_plan === 'enterprise' ? 'default' :
          row.subscription_plan === 'premium' ? 'secondary' : 'outline'
        }>
          {row.subscription_plan}
        </Badge>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (row: any) => (
        <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
          row.status === 'active' ? 'bg-green-100 text-green-800' :
          row.status === 'trial' ? 'bg-blue-100 text-blue-800' :
          'bg-gray-100 text-gray-800'
        }`}>
          {row.status}
        </span>
      ),
    },
    {
      key: 'created_at',
      header: 'Created',
      render: (row: any) => new Date(row.created_at).toLocaleDateString(),
      sortable: true,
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
          <h1 className="text-3xl font-bold tracking-tight">Institutions</h1>
          <p className="text-muted-foreground">Manage all registered institutions on the platform</p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Add Institution
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[600px]">
            <DialogHeader>
              <DialogTitle>Register New Institution</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleCreate} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Institution Name *</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="code">Institution Code *</Label>
                  <Input
                    id="code"
                    value={formData.code}
                    onChange={(e) => setFormData({ ...formData, code: e.target.value })}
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
                  <Label htmlFor="phone">Phone *</Label>
                  <Input
                    id="phone"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    required
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="address">Address</Label>
                <Input
                  id="address"
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                />
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="city">City</Label>
                  <Input
                    id="city"
                    value={formData.city}
                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="country">Country</Label>
                  <Input
                    id="country"
                    value={formData.country}
                    onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="website">Website</Label>
                  <Input
                    id="website"
                    value={formData.website}
                    onChange={(e) => setFormData({ ...formData, website: e.target.value })}
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="type">Institution Type</Label>
                  <Select
                    value={formData.type}
                    onValueChange={(v) => setFormData({ ...formData, type: v })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="school">School</SelectItem>
                      <SelectItem value="college">College</SelectItem>
                      <SelectItem value="university">University</SelectItem>
                      <SelectItem value="training_center">Training Center</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="plan">Subscription Plan</Label>
                  <Select
                    value={formData.subscriptionPlan}
                    onValueChange={(v) => setFormData({ ...formData, subscriptionPlan: v })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="basic">Basic</SelectItem>
                      <SelectItem value="premium">Premium</SelectItem>
                      <SelectItem value="enterprise">Enterprise</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <Button type="submit" className="w-full">Register Institution</Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All Institutions</CardTitle>
        </CardHeader>
        <CardContent>
          <DataTable
            columns={columns}
            data={institutions}
            keyExtractor={(row) => row.id}
            searchKeys={['name', 'code', 'city', 'country']}
            actions={(row) => [
              { label: 'View Details', onClick: () => router.push(`/dashboard/super-admin/institutions/${row.id}`) },
              { label: 'Edit', onClick: () => toast.info('Edit feature coming soon') },
              { label: 'Manage Users', onClick: () => router.push(`/dashboard/super-admin/institutions/${row.id}/users`) },
            ]}
          />
        </CardContent>
      </Card>
    </div>
  );
}
