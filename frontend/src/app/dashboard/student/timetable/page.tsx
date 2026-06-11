'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { academicApi } from '@/lib/api/academic';
import { useAuthStore } from '@/store/auth-store';
import { Calendar, Clock, MapPin, BookOpen, GraduationCap } from 'lucide-react';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const TIME_SLOTS = ['08:00', '09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00'];

export default function StudentTimetablePage() {
  const router = useRouter();
  const { user } = useAuthStore();
  const [timetable, setTimetable] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user?.primary_role !== 'student') {
      router.push('/dashboard');
      return;
    }
    loadTimetable();
  }, [user, router]);

  const loadTimetable = async () => {
    try {
      setLoading(true);
      const res = await academicApi.getTimetable();
      setTimetable(res || []);
    } catch (err) {
      toast.error('Failed to load timetable');
    } finally {
      setLoading(false);
    }
  };

  const getEntriesForDay = (dayIndex: number) => {
    return timetable.filter((entry) => entry.dayOfWeek === dayIndex);
  };

  const getEntryAtTime = (entries: any[], timeSlot: string) => {
    return entries.find((entry) => {
      const start = entry.startTime?.slice(0, 5);
      return start === timeSlot;
    });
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
        <h1 className="text-3xl font-bold tracking-tight">Timetable</h1>
        <p className="text-muted-foreground">Your weekly class schedule</p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Weekly Classes</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{timetable.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">School Days</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {new Set(timetable.map((t) => t.dayOfWeek)).size}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Subjects</CardTitle>
            <BookOpen className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {new Set(timetable.map((t) => t.subjectId)).size}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Weekly Schedule
          </CardTitle>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="border-b">
                <th className="text-left py-3 px-2 font-medium w-20">Time</th>
                {DAYS.slice(0, 5).map((day) => (
                  <th key={day} className="text-center py-3 px-2 font-medium min-w-[160px]">{day}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {TIME_SLOTS.map((time) => (
                <tr key={time} className="border-b last:border-0">
                  <td className="py-3 px-2 font-medium text-muted-foreground">{time}</td>
                  {DAYS.slice(0, 5).map((day, dayIndex) => {
                    const entries = getEntriesForDay(dayIndex + 1);
                    const entry = getEntryAtTime(entries, time);
                    return (
                      <td key={day} className="py-2 px-1">
                        {entry ? (
                          <div className="bg-primary/10 rounded-md p-2 text-xs space-y-1">
                            <div className="font-medium text-primary">{entry.subject?.name}</div>
                            <div className="flex items-center gap-1 text-muted-foreground">
                              <GraduationCap className="h-3 w-3" />
                              {entry.teacher?.profile?.first_name} {entry.teacher?.profile?.last_name}
                            </div>
                            <div className="flex items-center gap-1 text-muted-foreground">
                              <MapPin className="h-3 w-3" />
                              {entry.room || 'TBA'}
                            </div>
                          </div>
                        ) : (
                          <div className="h-full min-h-[60px]" />
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Today's Classes</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {timetable
            .filter((entry) => entry.dayOfWeek === new Date().getDay() || entry.dayOfWeek === 1)
            .slice(0, 5)
            .map((entry, i) => (
              <div key={i} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                <div className="flex items-center gap-3">
                  <div className="bg-primary/10 p-2 rounded-md">
                    <BookOpen className="h-4 w-4 text-primary" />
                  </div>
                  <div>
                    <div className="font-medium">{entry.subject?.name}</div>
                    <div className="text-sm text-muted-foreground">
                      {entry.teacher?.profile?.first_name} {entry.teacher?.profile?.last_name} • {entry.room || 'TBA'}
                    </div>
                  </div>
                </div>
                <Badge variant="outline">
                  {entry.startTime?.slice(0, 5)} - {entry.endTime?.slice(0, 5)}
                </Badge>
              </div>
            ))}
          {timetable.length === 0 && (
            <p className="text-muted-foreground text-center py-8">No classes scheduled</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
