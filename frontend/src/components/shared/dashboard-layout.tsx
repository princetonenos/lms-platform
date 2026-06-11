"use client";

import { useState, useEffect } from "react";
import { DashboardSidebar } from "./dashboard-sidebar";
import { DashboardHeader } from "./dashboard-header";
import { ScrollArea } from "@/components/ui/scroll-area";
import { getSocket, onNotification, onAnnouncement, onAttendanceUpdate } from "@/lib/socket";
import { toast } from "sonner";

export function DashboardLayout({ children }: { children: React.ReactNode }) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    // Initialize socket connection when dashboard mounts
    const socket = getSocket();

    const unsubNotification = onNotification((data) => {
      toast.info(data.message || 'New notification');
    });

    const unsubAnnouncement = onAnnouncement((data) => {
      toast.info(`Announcement: ${data.title || 'New announcement'}`, { duration: 6000 });
    });

    const unsubAttendance = onAttendanceUpdate((data) => {
      toast.success(`Attendance updated for ${data.className || 'class'}`);
    });

    return () => {
      unsubNotification();
      unsubAnnouncement();
      unsubAttendance();
    };
  }, []);

  return (
    <div className="flex h-screen bg-background">
      {/* Desktop Sidebar */}
      <div className="hidden lg:block">
        <DashboardSidebar
          collapsed={sidebarCollapsed}
          onToggle={() => setSidebarCollapsed(!sidebarCollapsed)}
        />
      </div>

      {/* Mobile Sidebar */}
      {mobileMenuOpen && (
        <>
          <div
            className="fixed inset-0 bg-black/50 z-40 lg:hidden"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="fixed left-0 top-0 z-50 lg:hidden">
            <DashboardSidebar
              collapsed={false}
              onToggle={() => setMobileMenuOpen(false)}
            />
          </div>
        </>
      )}

      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <DashboardHeader onMenuToggle={() => setMobileMenuOpen(!mobileMenuOpen)} />
        <ScrollArea className="flex-1">
          <main className="p-4 lg:p-6 max-w-7xl mx-auto w-full">
            {children}
          </main>
        </ScrollArea>
      </div>
    </div>
  );
}
