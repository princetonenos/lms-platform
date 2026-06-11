'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';
import { toast } from 'sonner';
import { institutionsApi } from '@/lib/api/institutions';
import { useAuthStore } from '@/store/auth-store';
import { Building2, Mail, Palette, Shield, Bell } from 'lucide-react';

export default function AdminSettingsPage() {
  const router = useRouter();
  const { user } = useAuthStore();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [institution, setInstitution] = useState<any>(null);
  const [settings, setSettings] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    country: '',
    website: '',
    timezone: 'UTC',
    language: 'en',
    allowSelfEnrollment: false,
    enableParentPortal: true,
    enableNotifications: true,
    gradingScale: 'percentage',
    attendanceThreshold: 75,
  });

  useEffect(() => {
    if (user?.primary_role !== 'institution_admin') {
      router.push('/dashboard');
      return;
    }
    loadSettings();
  }, [user, router]);

  const loadSettings = async () => {
    try {
      setLoading(true);
      const tenantId = localStorage.getItem('tenant_id');
      if (tenantId) {
        const res = await institutionsApi.getInstitution(tenantId);
        setInstitution(res);
        const s = res.settings || {};
        setSettings({
          name: res.name || '',
          email: res.billingEmail || '',
          phone: '',
          address: '',
          city: '',
          country: '',
          website: '',
          timezone: s.timezone || 'UTC',
          language: s.language || 'en',
          allowSelfEnrollment: s.allowSelfEnrollment || false,
          enableParentPortal: s.enableParentPortal !== false,
          enableNotifications: s.enableNotifications !== false,
          gradingScale: s.gradingScale || 'percentage',
          attendanceThreshold: s.attendanceThreshold || 75,
        });
      }
    } catch (err) {
      toast.error('Failed to load settings');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      const tenantId = localStorage.getItem('tenant_id');
      if (!tenantId) return;
      await institutionsApi.updateInstitution(tenantId, {
        name: settings.name,
        billing_email: settings.email,
        settings: {
          timezone: settings.timezone,
          language: settings.language,
          allowSelfEnrollment: settings.allowSelfEnrollment,
          enableParentPortal: settings.enableParentPortal,
          enableNotifications: settings.enableNotifications,
          gradingScale: settings.gradingScale,
          attendanceThreshold: settings.attendanceThreshold,
        },
      });
      toast.success('Settings saved successfully');
    } catch (err) {
      toast.error('Failed to save settings');
    } finally {
      setSaving(false);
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
        <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
        <p className="text-muted-foreground">Manage institution configuration and preferences</p>
      </div>

      <Tabs defaultValue="general" className="space-y-4">
        <TabsList>
          <TabsTrigger value="general">General</TabsTrigger>
          <TabsTrigger value="academic">Academic</TabsTrigger>
          <TabsTrigger value="notifications">Notifications</TabsTrigger>
        </TabsList>

        <TabsContent value="general">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Building2 className="h-5 w-5" />
                Institution Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Institution Name</Label>
                  <Input
                    id="name"
                    value={settings.name}
                    onChange={(e) => setSettings({ ...settings, name: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Billing Email</Label>
                  <Input
                    id="email"
                    type="email"
                    value={settings.email}
                    onChange={(e) => setSettings({ ...settings, email: e.target.value })}
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="timezone">Timezone</Label>
                  <Input
                    id="timezone"
                    value={settings.timezone}
                    onChange={(e) => setSettings({ ...settings, timezone: e.target.value })}
                    placeholder="e.g. Africa/Nairobi"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="language">Default Language</Label>
                  <Input
                    id="language"
                    value={settings.language}
                    onChange={(e) => setSettings({ ...settings, language: e.target.value })}
                    placeholder="e.g. en"
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="academic">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Palette className="h-5 w-5" />
                Academic Settings
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label className="text-base">Allow Self Enrollment</Label>
                  <p className="text-sm text-muted-foreground">Students can enroll themselves in courses</p>
                </div>
                <Switch
                  checked={settings.allowSelfEnrollment}
                  onCheckedChange={(v) => setSettings({ ...settings, allowSelfEnrollment: v })}
                />
              </div>
              <Separator />
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label className="text-base">Enable Parent Portal</Label>
                  <p className="text-sm text-muted-foreground">Parents can view children's progress</p>
                </div>
                <Switch
                  checked={settings.enableParentPortal}
                  onCheckedChange={(v) => setSettings({ ...settings, enableParentPortal: v })}
                />
              </div>
              <Separator />
              <div className="space-y-2">
                <Label htmlFor="attendanceThreshold">Attendance Threshold (%)</Label>
                <Input
                  id="attendanceThreshold"
                  type="number"
                  min={0}
                  max={100}
                  value={settings.attendanceThreshold}
                  onChange={(e) => setSettings({ ...settings, attendanceThreshold: parseInt(e.target.value) || 0 })}
                />
                <p className="text-sm text-muted-foreground">Minimum attendance percentage required</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="notifications">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Bell className="h-5 w-5" />
                Notification Preferences
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label className="text-base">Enable Notifications</Label>
                  <p className="text-sm text-muted-foreground">Send email and in-app notifications</p>
                </div>
                <Switch
                  checked={settings.enableNotifications}
                  onCheckedChange={(v) => setSettings({ ...settings, enableNotifications: v })}
                />
              </div>
              <Separator />
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label className="text-base">Assignment Reminders</Label>
                  <p className="text-sm text-muted-foreground">Notify students before due dates</p>
                </div>
                <Switch defaultChecked />
              </div>
              <Separator />
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label className="text-base">Attendance Alerts</Label>
                  <p className="text-sm text-muted-foreground">Alert parents for absent students</p>
                </div>
                <Switch defaultChecked />
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <div className="flex justify-end gap-4">
        <Button variant="outline" onClick={() => loadSettings()}>Reset</Button>
        <Button onClick={handleSave} disabled={saving}>
          {saving ? 'Saving...' : 'Save Changes'}
        </Button>
      </div>
    </div>
  );
}
