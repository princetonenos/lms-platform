import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  BookOpen,
  ClipboardList,
  Clock,
  TrendingUp,
  Calendar,
  ArrowRight,
} from "lucide-react";

const courses = [
  { name: "Mathematics", progress: 78, teacher: "Mr. Smith", nextLesson: "Algebra - Chapter 5" },
  { name: "Physics", progress: 65, teacher: "Mrs. Johnson", nextLesson: "Electromagnetism" },
  { name: "Chemistry", progress: 92, teacher: "Dr. Williams", nextLesson: "Organic Compounds" },
  { name: "English Literature", progress: 85, teacher: "Ms. Davis", nextLesson: "Shakespeare Analysis" },
];

const assignments = [
  { title: "Math Problem Set 4", course: "Mathematics", due: "2 days", status: "pending" },
  { title: "Physics Lab Report", course: "Physics", due: "4 days", status: "pending" },
  { title: "Essay: Hamlet", course: "English Literature", due: "1 week", status: "submitted" },
];

export default function StudentDashboard() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Student Dashboard</h1>
        <p className="text-muted-foreground">Track your courses, assignments, and progress</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {[
          { title: "Enrolled Courses", value: "8", icon: BookOpen },
          { title: "Pending Assignments", value: "5", icon: ClipboardList },
          { title: "Average Grade", value: "87%", icon: TrendingUp },
          { title: "Attendance", value: "96%", icon: Calendar },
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
                <CardTitle>My Courses</CardTitle>
                <CardDescription>Continue where you left off</CardDescription>
              </div>
              <Button variant="ghost" size="sm">
                View All <ArrowRight className="h-4 w-4 ml-1" />
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {courses.map((course) => (
              <div key={course.name} className="space-y-2">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">{course.name}</p>
                    <p className="text-sm text-muted-foreground">{course.teacher}</p>
                  </div>
                  <span className="text-sm font-medium">{course.progress}%</span>
                </div>
                <Progress value={course.progress} className="h-2" />
                <p className="text-xs text-muted-foreground">
                  Next: {course.nextLesson}
                </p>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Assignments</CardTitle>
                <CardDescription>Upcoming and recent submissions</CardDescription>
              </div>
              <Button variant="ghost" size="sm">
                View All <ArrowRight className="h-4 w-4 ml-1" />
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {assignments.map((assignment) => (
                <div
                  key={assignment.title}
                  className="flex items-center justify-between border-b last:border-0 pb-4 last:pb-0"
                >
                  <div className="space-y-1">
                    <p className="font-medium">{assignment.title}</p>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <span>{assignment.course}</span>
                      <span>•</span>
                      <span className="flex items-center gap-1">
                        <Clock className="h-3 w-3" /> {assignment.due}
                      </span>
                    </div>
                  </div>
                  <Badge
                    variant={assignment.status === "submitted" ? "success" : "warning"}
                  >
                    {assignment.status}
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
