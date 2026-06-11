'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { toast } from 'sonner';
import { financeApi } from '@/lib/api/finance';
import { useAuthStore } from '@/store/auth-store';
import { CreditCard, DollarSign, Receipt, Wallet, AlertCircle, CheckCircle2 } from 'lucide-react';

export default function ParentFeesPage() {
  const router = useRouter();
  const { user } = useAuthStore();
  const [children, setChildren] = useState<any[]>([]);
  const [selectedChild, setSelectedChild] = useState('');
  const [fees, setFees] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user?.primary_role !== 'parent') {
      router.push('/dashboard');
      return;
    }
    const mockChildren = [
      { id: '1', name: 'John Doe', class: 'Form 1A' },
      { id: '2', name: 'Jane Doe', class: 'Form 2B' },
    ];
    setChildren(mockChildren);
    if (mockChildren.length > 0) {
      setSelectedChild(mockChildren[0].id);
      loadFees(mockChildren[0].id);
    } else {
      setLoading(false);
    }
  }, [user, router]);

  const loadFees = async (studentId: string) => {
    try {
      setLoading(true);
      const res = await financeApi.getStudentFees(studentId);
      setFees(Array.isArray(res) ? res : res?.invoices || []);
    } catch (err) {
      toast.error('Failed to load fee data');
    } finally {
      setLoading(false);
    }
  };

  const handleChildChange = (childId: string) => {
    setSelectedChild(childId);
    loadFees(childId);
  };

  const selectedChildData = children.find((c) => c.id === selectedChild);

  const totalDue = fees.reduce((sum: number, f: any) => sum + Number(f.balance || f.totalAmount || 0), 0);
  const totalPaid = fees.reduce((sum: number, f: any) => sum + Number(f.paidAmount || 0), 0);
  const totalAmount = fees.reduce((sum: number, f: any) => sum + Number(f.totalAmount || 0), 0);
  const paidPct = totalAmount > 0 ? (totalPaid / totalAmount) * 100 : 0;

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
          <h1 className="text-3xl font-bold tracking-tight">Fees</h1>
          <p className="text-muted-foreground">View and manage fee payments for your children</p>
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
              <Wallet className="h-8 w-8 text-primary" />
            </div>
            <div>
              <h2 className="text-xl font-bold">{selectedChildData.name}</h2>
              <p className="text-muted-foreground">{selectedChildData.class}</p>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Fees</CardTitle>
            <Receipt className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${totalAmount.toLocaleString()}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Amount Paid</CardTitle>
            <CheckCircle2 className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${totalPaid.toLocaleString()}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Balance Due</CardTitle>
            <AlertCircle className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">${totalDue.toLocaleString()}</div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Payment Progress</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>Paid</span>
              <span className="font-medium">{paidPct.toFixed(0)}%</span>
            </div>
            <Progress value={paidPct} className="h-2" />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Fee Details</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {fees.map((fee: any, i: number) => (
            <div key={i} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
              <div className="flex items-center gap-3">
                <div className="bg-primary/10 p-2 rounded-md">
                  <DollarSign className="h-4 w-4 text-primary" />
                </div>
                <div>
                  <div className="font-medium">{fee.invoiceNumber || fee.fee?.name || 'Fee'}</div>
                  <div className="text-sm text-muted-foreground">Due: {new Date(fee.dueDate).toLocaleDateString()}</div>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="text-right">
                  <div className="font-medium">${Number(fee.balance || fee.totalAmount).toLocaleString()}</div>
                  <div className="text-xs text-muted-foreground">
                    Paid: ${Number(fee.paidAmount || 0).toLocaleString()}
                  </div>
                </div>
                <Badge
                  variant={
                    fee.status === 'paid' ? 'default' :
                    fee.status === 'partial' ? 'secondary' :
                    fee.status === 'overdue' ? 'destructive' :
                    'outline'
                  }
                >
                  {fee.status}
                </Badge>
              </div>
            </div>
          ))}
          {fees.length === 0 && (
            <div className="text-center py-12 text-muted-foreground">
              <CreditCard className="h-12 w-12 mx-auto mb-4" />
              <p>No fee records available</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
