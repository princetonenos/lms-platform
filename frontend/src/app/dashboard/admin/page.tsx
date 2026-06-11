import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Users,
  GraduationCap,
  School,
  CalendarCheck,
  TrendingUp,
  TrendingDown,
  BookOpen,
} from "lucide-react";

const stats = [
  {
    title: "Total Students",
    value: "1,245",
    change: "+5%",
    trend: "up",
    icon: Users,
  },
  {
    title: "Teachers",
    value: "86",
    change: "+2%",
    trend: "up",
    icon: GraduationCap,
  },
  {
    title: "Classes",
    value: "42",
    change: "0%",
    trend: "neutral",
    icon: School,
  },
  {
    title: "Attendance Today",
    value: "94.2%",
    change: "+1.2%",
    trend: "up",
    icon: CalendarCheck,
  },
];

export default function AdminDashboard() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Institution Dashboard</h1>
        <p className="text-muted-foreground">
          Manage your institution, staff, students, and academic operations
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.title}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {stat.title}
              </CardTitle>
              <stat.icon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stat.value}</div>
              <div className="flex items-center gap-1 text-xs">
                {stat.trend === "up" ? (
                  <TrendingUp className="h-3 w-3 text-success" />
                ) : stat.trend === "down" ? (
                  <TrendingDown className="h-3 w-3 text-destructive" />
                ) : null}
                <span
                  className={
                    stat.trend === "up"
                      ? "text-success"
                      : stat.trend === "down"
                      ? "text-destructive"
                      : "text-muted-foreground"
                  }
                >
                  {stat.change}
                </span>
                <span className="text-muted-foreground">from last term</span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Upcoming Events</CardTitle>
            <CardDescription>Next 7 days</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {[
                { title: "Mid-term Exams Begin", date: "Tomorrow", type: "exam" },
                { title: "Parent-Teacher Meeting", date: "In 3 days", type: "meeting" },
                { title: "Science Fair", date: "In 5 days", type: "event" },
                { title: "End of Term 1", date: "In 7 days", type: "deadline" },
              ].map((event) => (
                <div
                  key={event.title}
                  className="flex items-center justify-between border-b last:border-0 pb-3 last:pb-0"
                >
                  <div>
                    <p className="font-medium">{event.title}</p>
                    <p className="text-sm text-muted-foreground">{event.date}</p>
                  </div>
                  <Badge variant="outline">{event.type}</Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
            <CardDescription>Frequently used operations</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-3">
              {[
                { label: "Add Student", icon: Users, href: "/dashboard/admin/students" },
                { label: "Add Teacher", icon: GraduationCap, href: "/dashboard/admin/teachers" },
                { label: "Create Class", icon: School, href: "/dashboard/admin/classes" },
                { label: "Post Announcement", icon: BookOpen, href: "/dashboard/admin/announcements" },
              ].map((action) => (
                <a
                  key={action.label}
                  href={action.href}
                  className="flex items-center gap-3 p-3 rounded-lg border hover:bg-accent transition-colors"
                >
                  <action.icon className="h-5 w-5 text-primary" />
                  <span className="text-sm font-medium">{action.label}</span>
                </a>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
