import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Users,
  School,
  CreditCard,
  Activity,
  TrendingUp,
  TrendingDown,
  AlertTriangle,
} from "lucide-react";

const stats = [
  {
    title: "Total Institutions",
    value: "1,248",
    change: "+12%",
    trend: "up",
    icon: School,
  },
  {
    title: "Active Users",
    value: "45,231",
    change: "+8%",
    trend: "up",
    icon: Users,
  },
  {
    title: "Monthly Revenue",
    value: "$124,500",
    change: "+23%",
    trend: "up",
    icon: CreditCard,
  },
  {
    title: "Open Tickets",
    value: "18",
    change: "-5%",
    trend: "down",
    icon: AlertTriangle,
  },
];

export default function SuperAdminDashboard() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Super Admin Dashboard</h1>
        <p className="text-muted-foreground">Platform overview and system management</p>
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
                ) : (
                  <TrendingDown className="h-3 w-3 text-destructive" />
                )}
                <span
                  className={
                    stat.trend === "up" ? "text-success" : "text-destructive"
                  }
                >
                  {stat.change}
                </span>
                <span className="text-muted-foreground">from last month</span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Recent Institutions</CardTitle>
            <CardDescription>Newly registered institutions</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {[
                { name: "Acme Academy", status: "trial", date: "2 hours ago" },
                { name: "Global Learning Center", status: "active", date: "5 hours ago" },
                { name: "Tech Institute", status: "trial", date: "1 day ago" },
                { name: "Springfield High", status: "active", date: "2 days ago" },
              ].map((inst) => (
                <div
                  key={inst.name}
                  className="flex items-center justify-between border-b last:border-0 pb-3 last:pb-0"
                >
                  <div>
                    <p className="font-medium">{inst.name}</p>
                    <p className="text-sm text-muted-foreground">{inst.date}</p>
                  </div>
                  <Badge
                    variant={inst.status === "active" ? "success" : "warning"}
                  >
                    {inst.status}
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>System Health</CardTitle>
            <CardDescription>Current system status</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {[
                { name: "API Server", status: "operational", latency: "45ms" },
                { name: "Database", status: "operational", latency: "12ms" },
                { name: "Redis", status: "operational", latency: "3ms" },
                { name: "Storage", status: "operational", latency: "89ms" },
              ].map((service) => (
                <div
                  key={service.name}
                  className="flex items-center justify-between"
                >
                  <div className="flex items-center gap-3">
                    <div className="h-2 w-2 rounded-full bg-success" />
                    <span>{service.name}</span>
                  </div>
                  <span className="text-sm text-muted-foreground">{service.latency}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
