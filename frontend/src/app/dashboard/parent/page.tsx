import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  Users,
  TrendingUp,
  CalendarCheck,
  CreditCard,
  ArrowRight,
  AlertTriangle,
} from "lucide-react";

const children = [
  {
    name: "Alice Johnson",
    grade: "Class 10A",
    attendance: 94,
    avgGrade: 88,
    alerts: ["Missed assignment in Math"],
  },
  {
    name: "Bob Johnson",
    grade: "Class 8B",
    attendance: 98,
    avgGrade: 92,
    alerts: [],
  },
];

export default function ParentDashboard() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Parent Dashboard</h1>
        <p className="text-muted-foreground">Monitor your children's academic progress</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {[
          { title: "Children", value: "2", icon: Users },
          { title: "Avg Attendance", value: "96%", icon: CalendarCheck },
          { title: "Avg Grade", value: "90%", icon: TrendingUp },
          { title: "Fees Due", value: "$1,200", icon: CreditCard },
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

      <div className="space-y-4">
        <h2 className="text-lg font-semibold">My Children</h2>
        <div className="grid gap-4 md:grid-cols-2">
          {children.map((child) => (
            <Card key={child.name}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>{child.name}</CardTitle>
                    <CardDescription>{child.grade}</CardDescription>
                  </div>
                  <Button variant="ghost" size="sm">
                    Details <ArrowRight className="h-4 w-4 ml-1" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Attendance</span>
                    <span className="font-medium">{child.attendance}%</span>
                  </div>
                  <Progress value={child.attendance} className="h-2" />
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Average Grade</span>
                    <span className="font-medium">{child.avgGrade}%</span>
                  </div>
                  <Progress value={child.avgGrade} className="h-2" />
                </div>

                {child.alerts.length > 0 && (
                  <div className="rounded-lg bg-warning/10 p-3">
                    <div className="flex items-start gap-2">
                      <AlertTriangle className="h-4 w-4 text-warning shrink-0 mt-0.5" />
                      <div className="space-y-1">
                        {child.alerts.map((alert) => (
                          <p key={alert} className="text-sm text-warning-dark">{alert}</p>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
