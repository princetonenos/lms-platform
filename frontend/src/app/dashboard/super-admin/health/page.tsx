'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { DataTable } from '@/components/shared/data-table';
import { analyticsApi } from '@/lib/api/analytics';
import { useAuthStore } from '@/store/auth-store';
import { Activity, Database, Server, HardDrive, CheckCircle2, AlertCircle, XCircle, Clock } from 'lucide-react';

export default function SuperAdminHealthPage() {
  const router = useRouter();
  const { user } = useAuthStore();
  const [health, setHealth] = useState<any>(null);
  const [loading, setLoading] = useState(true);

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
      const res = await analyticsApi.getSystemHealth();
      setHealth(res);
    } catch (err) {
      toast.error('Failed to load system health');
    } finally {
      setLoading(false);
    }
  };

  const statusIcon = (status: string) => {
    if (status === 'healthy') return <CheckCircle2 className="h-5 w-5 text-green-500" />;
    if (status === 'degraded') return <AlertCircle className="h-5 w-5 text-yellow-500" />;
    return <XCircle className="h-5 w-5 text-red-500" />;
  };

  const columns = [
    {
      key: 'name',
      header: 'Service',
      render: (row: any) => (
        <div className="flex items-center gap-2">
          <Server className="h-4 w-4 text-primary" />
          <span className="font-medium">{row.name}</span>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (row: any) => (
        <div className="flex items-center gap-2">
          {statusIcon(row.status)}
          <Badge variant={row.status === 'healthy' ? 'default' : 'destructive'}>
            {row.status}
          </Badge>
        </div>
      ),
    },
    {
      key: 'lastChecked',
      header: 'Last Checked',
      render: (row: any) => (
        <div className="flex items-center gap-1 text-muted-foreground text-sm">
          <Clock className="h-3.5 w-3.5" />
          {new Date(row.lastChecked).toLocaleTimeString()}
        </div>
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
          <h1 className="text-3xl font-bold tracking-tight">System Health</h1>
          <p className="text-muted-foreground">Monitor platform services and performance</p>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Overall Status</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              {statusIcon(health?.status)}
              <span className="text-2xl font-bold capitalize">{health?.status || 'unknown'}</span>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Institutions</CardTitle>
            <HardDrive className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{health?.metrics?.institutionCount || 0}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Users</CardTitle>
            <Database className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{health?.metrics?.userCount || 0}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">24h Logins</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{health?.metrics?.recentLogins || 0}</div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Service Health Checks</CardTitle>
          </CardHeader>
          <CardContent>
            <DataTable
              columns={columns}
              data={health?.institutionsHealth || []}
              keyExtractor={(row, i) => `${row.name}-${i}`}
            />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Performance Metrics</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {Object.entries(health?.checks || {}).map(([name, check]: [string, any]) => (
              <div key={name} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  {statusIcon(check.status)}
                  <span className="font-medium capitalize">{name}</span>
                </div>
                <span className="text-sm text-muted-foreground">{check.responseTimeMs}ms</span>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
