"use client";

import Link from "next/link";
import { useState } from "react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { useAuthStore } from "@/store/auth-store";
import {
  Bell,
  Search,
  Menu,
  X,
  Shield,
  GraduationCap,
  User,
  Settings,
  LogOut,
} from "lucide-react";

export function DashboardHeader({ onMenuToggle }: { onMenuToggle: () => void }) {
  const { user, tenant, logout } = useAuthStore();
  const [showMobileSearch, setShowMobileSearch] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  const initials = user?.profile
    ? `${user.profile.firstName?.[0] || ""}${user.profile.lastName?.[0] || ""}`.toUpperCase()
    : user?.email?.[0]?.toUpperCase() || "U";

  const roleLabel =
    user?.userRoles?.find((r) => r.isPrimary)?.role?.name || "User";

  return (
    <header className="sticky top-0 z-40 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="flex h-16 items-center justify-between px-4 lg:px-6">
        <div className="flex items-center gap-4">
          <button
            onClick={onMenuToggle}
            className="lg:hidden p-2 rounded-md hover:bg-accent"
          >
            <Menu className="h-5 w-5" />
          </button>

          {showMobileSearch ? (
            <div className="flex items-center gap-2">
              <input
                type="text"
                placeholder="Search..."
                className="h-9 w-[200px] rounded-md border bg-transparent px-3 py-1 text-sm outline-none focus:ring-2 focus:ring-ring"
                autoFocus
              />
              <button
                onClick={() => setShowMobileSearch(false)}
                className="p-2 rounded-md hover:bg-accent"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <>
              <div className="hidden md:flex items-center gap-2 text-sm text-muted-foreground">
                <Search className="h-4 w-4" />
                <span>Press ⌘K to search</span>
              </div>
              <button
                onClick={() => setShowMobileSearch(true)}
                className="md:hidden p-2 rounded-md hover:bg-accent"
              >
                <Search className="h-5 w-5" />
              </button>
            </>
          )}
        </div>

        <div className="flex items-center gap-3">
          {tenant && (
            <div className="hidden sm:flex items-center gap-2">
              <GraduationCap className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm font-medium truncate max-w-[150px]">{tenant.name}</span>
              <Badge variant="secondary" className="text-xs">
                {tenant.subscriptionTier}
              </Badge>
            </div>
          )}

          <button className="relative p-2 rounded-md hover:bg-accent">
            <Bell className="h-5 w-5" />
            <span className="absolute top-1 right-1 h-2 w-2 rounded-full bg-destructive" />
          </button>

          <div className="relative">
            <button
              onClick={() => setShowProfileMenu(!showProfileMenu)}
              className="flex items-center gap-2 p-1 rounded-lg hover:bg-accent"
            >
              <Avatar className="h-8 w-8">
                <AvatarFallback className="bg-primary text-primary-foreground text-xs">
                  {initials}
                </AvatarFallback>
              </Avatar>
              <div className="hidden md:block text-left">
                <p className="text-sm font-medium leading-none">
                  {user?.profile
                    ? `${user.profile.firstName} ${user.profile.lastName}`
                    : user?.email}
                </p>
                <p className="text-xs text-muted-foreground">{roleLabel}</p>
              </div>
            </button>

            {showProfileMenu && (
              <>
                <div
                  className="fixed inset-0 z-40"
                  onClick={() => setShowProfileMenu(false)}
                />
                <div className="absolute right-0 mt-2 w-56 rounded-xl border bg-card shadow-lg z-50 py-1">
                  <div className="px-4 py-3 border-b">
                    <p className="text-sm font-medium">
                      {user?.profile
                        ? `${user.profile.firstName} ${user.profile.lastName}`
                        : user?.email}
                    </p>
                    <p className="text-xs text-muted-foreground truncate">{user?.email}</p>
                  </div>
                  <div className="p-1">
                    <Link
                      href="/dashboard/profile"
                      className="flex items-center gap-2 px-3 py-2 text-sm rounded-md hover:bg-accent"
                      onClick={() => setShowProfileMenu(false)}
                    >
                      <User className="h-4 w-4" />
                      Profile
                    </Link>
                    <Link
                      href="/dashboard/settings"
                      className="flex items-center gap-2 px-3 py-2 text-sm rounded-md hover:bg-accent"
                      onClick={() => setShowProfileMenu(false)}
                    >
                      <Settings className="h-4 w-4" />
                      Settings
                    </Link>
                    {user?.userRoles?.some(
                      (r) => r.role?.system_key === "super_admin"
                    ) && (
                      <Link
                        href="/dashboard/super-admin"
                        className="flex items-center gap-2 px-3 py-2 text-sm rounded-md hover:bg-accent"
                        onClick={() => setShowProfileMenu(false)}
                      >
                        <Shield className="h-4 w-4" />
                        Super Admin
                      </Link>
                    )}
                  </div>
                  <div className="border-t p-1">
                    <button
                      onClick={() => {
                        logout();
                        setShowProfileMenu(false);
                      }}
                      className="flex w-full items-center gap-2 px-3 py-2 text-sm rounded-md hover:bg-accent text-destructive"
                    >
                      <LogOut className="h-4 w-4" />
                      Sign out
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
