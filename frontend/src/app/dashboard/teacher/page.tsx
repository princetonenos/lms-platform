import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  BookOpen,
  ClipboardList,
  CalendarCheck,
  Users,
  Clock,
  ArrowRight,
} from "lucide-react";

const myClasses = [
  { name: "Mathematics - Class 10A", students: 32, subject: "Mathematics", nextClass: "Today, 9:00 AM" },
  { name: "Physics - Class 12B", students: 28, subject: "Physics", nextClass: "Today, 11:30 AM" },
  { name: "Chemistry - Class 11A", students: 30, subject: "Chemistry", nextClass: "Tomorrow, 10:00 AM" },
];

const pendingTasks = [
  { title: "Grade Assignment 3", course: "Mathematics 10A", due: "2 days left", priority: "high" },
  { title: "Prepare Quiz", course: "Physics 12B", due: "3 days left", priority: "medium" },
  { title: "Review Lab Reports", course: "Chemistry 11A", due: "5 days left", priority: "low" },
];

export default function TeacherDashboard() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Teacher Dashboard</h1>
        <p className="text-muted-foreground">Manage your classes, assignments, and students</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {[
          { title: "My Classes", value: "6", icon: BookOpen },
          { title: "Total Students", value: "186", icon: Users },
          { title: "Pending Grading", value: "24", icon: ClipboardList },
          { title: "Classes Today", value: "4", icon: CalendarCheck },
        ].map((stat) => (
          <Card key={stat.title}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {stat.title}
              </CardTitle>
              <stat.icon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stat.value}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>My Classes</CardTitle>
                <CardDescription>Classes you are teaching this term</CardDescription>
              </div>
              <Button variant="ghost" size="sm">
                View All <ArrowRight className="h-4 w-4 ml-1" />
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {myClasses.map((cls) => (
                <div
                  key={cls.name}
                  className="flex items-center justify-between border-b last:border-0 pb-4 last:pb-0"
                >
                  <div className="space-y-1">
                    <p className="font-medium">{cls.name}</p>
                    <div className="flex items-center gap-3 text-sm text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Users className="h-3 w-3" /> {cls.students} students
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="h-3 w-3" /> {cls.nextClass}
                      </span>
                    </div>
                  </div>
                  <Badge variant="secondary">{cls.subject}</Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Pending Tasks</CardTitle>
                <CardDescription>Assignments requiring your attention</CardDescription>
              </div>
              <Button variant="ghost" size="sm">
                View All <ArrowRight className="h-4 w-4 ml-1" />
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {pendingTasks.map((task) => (
                <div
                  key={task.title}
                  className="flex items-center justify-between border-b last:border-0 pb-4 last:pb-0"
                >
                  <div className="space-y-1">
                    <p className="font-medium">{task.title}</p>
                    <p className="text-sm text-muted-foreground">{task.course}</p>
                  </div>
                  <div className="text-right">
                    <Badge
                      variant={
                        task.priority === "high"
                          ? "destructive"
                          : task.priority === "medium"
                          ? "warning"
                          : "secondary"
                      }
                    >
                      {task.due}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
