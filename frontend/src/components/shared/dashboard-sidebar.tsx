"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils/cn";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import {
  LayoutDashboard,
  Users,
  School,
  BookOpen,
  ClipboardList,
  CalendarCheck,
  MessageSquare,
  CreditCard,
  Settings,
  BarChart3,
  Shield,
  Bell,
  HelpCircle,
  ChevronLeft,
  ChevronRight,
  LogOut,
  GraduationCap,
} from "lucide-react";
import { useAuthStore } from "@/store/auth-store";

interface NavItem {
  label: string;
  href: string;
  icon: React.ElementType;
  roles?: string[];
}

interface NavSection {
  title: string;
  items: NavItem[];
}

function getNavItems(role: string): NavSection[] {
  const common: NavSection[] = [
    {
      title: "Main",
      items: [
        { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
        { label: "Messages", href: "/dashboard/messages", icon: MessageSquare },
        { label: "Notifications", href: "/dashboard/notifications", icon: Bell },
      ],
    },
  ];

  const roleSections: Record<string, NavSection[]> = {
    super_admin: [
      {
        title: "Platform",
        items: [
          { label: "Institutions", href: "/dashboard/super-admin/institutions", icon: School },
          { label: "Users", href: "/dashboard/super-admin/users", icon: Users },
          { label: "Revenue", href: "/dashboard/super-admin/revenue", icon: CreditCard },
          { label: "System Health", href: "/dashboard/super-admin/health", icon: BarChart3 },
        ],
      },
    ],
    institution_admin: [
      {
        title: "Academic",
        items: [
          { label: "Academic Years", href: "/dashboard/admin/years", icon: School },
          { label: "Classes", href: "/dashboard/admin/classes", icon: Users },
          { label: "Teachers", href: "/dashboard/admin/teachers", icon: GraduationCap },
          { label: "Students", href: "/dashboard/admin/students", icon: Users },
          { label: "Subjects", href: "/dashboard/admin/subjects", icon: BookOpen },
          { label: "Timetable", href: "/dashboard/admin/timetable", icon: CalendarCheck },
        ],
      },
      {
        title: "Management",
        items: [
          { label: "Attendance", href: "/dashboard/admin/attendance", icon: CalendarCheck },
          { label: "Fees", href: "/dashboard/admin/fees", icon: CreditCard },
          { label: "Reports", href: "/dashboard/admin/reports", icon: BarChart3 },
          { label: "Settings", href: "/dashboard/admin/settings", icon: Settings },
        ],
      },
    ],
    teacher: [
      {
        title: "Teaching",
        items: [
          { label: "My Classes", href: "/dashboard/teacher/classes", icon: School },
          { label: "Course Builder", href: "/dashboard/teacher/courses", icon: BookOpen },
          { label: "Assignments", href: "/dashboard/teacher/assignments", icon: ClipboardList },
          { label: "Quizzes", href: "/dashboard/teacher/quizzes", icon: HelpCircle },
          { label: "Gradebook", href: "/dashboard/teacher/gradebook", icon: BarChart3 },
        ],
      },
      {
        title: "Management",
        items: [
          { label: "Attendance", href: "/dashboard/teacher/attendance", icon: CalendarCheck },
          { label: "Calendar", href: "/dashboard/teacher/calendar", icon: CalendarCheck },
        ],
      },
    ],
    student: [
      {
        title: "Learning",
        items: [
          { label: "My Courses", href: "/dashboard/student/courses", icon: BookOpen },
          { label: "Assignments", href: "/dashboard/student/assignments", icon: ClipboardList },
          { label: "Grades", href: "/dashboard/student/grades", icon: BarChart3 },
          { label: "Timetable", href: "/dashboard/student/timetable", icon: CalendarCheck },
        ],
      },
    ],
    parent: [
      {
        title: "Family",
        items: [
          { label: "My Children", href: "/dashboard/parent/children", icon: Users },
          { label: "Progress", href: "/dashboard/parent/progress", icon: BarChart3 },
          { label: "Attendance", href: "/dashboard/parent/attendance", icon: CalendarCheck },
          { label: "Fees", href: "/dashboard/parent/fees", icon: CreditCard },
        ],
      },
    ],
  };

  return [...common, ...(roleSections[role] || [])];
}

interface DashboardSidebarProps {
  collapsed: boolean;
  onToggle: () => void;
}

export function DashboardSidebar({ collapsed, onToggle }: DashboardSidebarProps) {
  const pathname = usePathname();
  const { user, logout } = useAuthStore();
  const primaryRole = user?.userRoles?.find((r) => r.isPrimary)?.role?.system_key || "student";
  const navSections = getNavItems(primaryRole);

  return (
    <div
      className={cn(
        "flex flex-col h-screen bg-card border-r transition-all duration-300",
        collapsed ? "w-[72px]" : "w-[280px]"
      )}
    >
      <div className="flex items-center justify-between h-16 px-4 border-b">
        <Link href="/dashboard" className="flex items-center gap-2 overflow-hidden">
          <GraduationCap className="h-6 w-6 text-primary shrink-0" />
          {!collapsed && (
            <span className="font-bold text-lg truncate">LMS</span>
          )}
        </Link>
        <button
          onClick={onToggle}
          className="p-1 rounded-md hover:bg-accent shrink-0"
        >
          {collapsed ? (
            <ChevronRight className="h-4 w-4" />
          ) : (
            <ChevronLeft className="h-4 w-4" />
          )}
        </button>
      </div>

      <ScrollArea className="flex-1 py-4">
        <nav className="px-2 space-y-6">
          {navSections.map((section) => (
            <div key={section.title}>
              {!collapsed && (
                <h3 className="px-3 mb-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  {section.title}
                </h3>
              )}
              <ul className="space-y-1">
                {section.items.map((item) => {
                  const isActive = pathname === item.href || pathname?.startsWith(`${item.href}/`);
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        className={cn(
                          "flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors",
                          isActive
                            ? "bg-primary/10 text-primary"
                            : "text-muted-foreground hover:bg-accent hover:text-foreground",
                          collapsed && "justify-center px-2"
                        )}
                        title={collapsed ? item.label : undefined}
                      >
                        <item.icon className="h-5 w-5 shrink-0" />
                        {!collapsed && <span>{item.label}</span>}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>
      </ScrollArea>

      <div className="p-2 border-t">
        <button
          onClick={() => logout()}
          className={cn(
            "flex items-center gap-3 px-3 py-2 w-full rounded-lg text-sm font-medium text-muted-foreground hover:bg-accent hover:text-foreground transition-colors",
            collapsed && "justify-center px-2"
          )}
          title={collapsed ? "Sign out" : undefined}
        >
          <LogOut className="h-5 w-5 shrink-0" />
          {!collapsed && <span>Sign out</span>}
        </button>
      </div>
    </div>
  );
}
