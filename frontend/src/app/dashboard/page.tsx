"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/auth-store";
import { Skeleton } from "@/components/ui/skeleton";

export default function DashboardRedirect() {
  const router = useRouter();
  const { user, isLoading } = useAuthStore();

  useEffect(() => {
    if (!isLoading) {
      const primaryRole = user?.userRoles?.find((r) => r.isPrimary)?.role?.system_key;

      switch (primaryRole) {
        case "super_admin":
          router.replace("/dashboard/super-admin");
          break;
        case "institution_admin":
          router.replace("/dashboard/admin");
          break;
        case "teacher":
          router.replace("/dashboard/teacher");
          break;
        case "student":
          router.replace("/dashboard/student");
          break;
        case "parent":
          router.replace("/dashboard/parent");
          break;
        default:
          router.replace("/dashboard/student");
      }
    }
  }, [user, isLoading, router]);

  return (
    <div className="flex items-center justify-center h-screen">
      <div className="space-y-4 w-64">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-3/4" />
      </div>
    </div>
  );
}
