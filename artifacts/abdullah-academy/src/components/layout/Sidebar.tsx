import React from "react";
import { Link, useLocation } from "wouter";
import { LayoutDashboard, Users, BookOpen, Video, BarChart2, Shield, LogOut, Award, Layers, Brain, MessageSquare } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { cn } from "@/lib/utils";

export function Sidebar() {
  const { user, logout } = useAuth();
  const [location] = useLocation();

  const superAdminLinks = [
    { href: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
    { href: "/admin/rooms", label: "Academy Rooms", icon: Layers },
    { href: "/admin/users", label: "User Management", icon: Users },
    { href: "/admin/referrals", label: "Leaderboards", icon: Award },
  ];

  const roomAdminLinks = [
    { href: "/room-admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
    { href: "/room-admin/courses", label: "Courses", icon: BookOpen },
    { href: "/room-admin/meetings", label: "Meetings", icon: Video },
    { href: "/room-admin/students", label: "Students", icon: Users },
    { href: "/room-admin/attendance", label: "Attendance", icon: BarChart2 },
  ];

  const studentLinks = [
    { href: "/student", label: "Dashboard", icon: LayoutDashboard, exact: true },
    { href: "/student/courses", label: "Courses", icon: BookOpen },
    { href: "/student/meetings", label: "Live Sessions", icon: Video },
    { href: "/student/ai-tutor", label: "AI Tutor", icon: Brain },
    { href: "/student/leaderboard", label: "Leaderboard", icon: Award },
    { href: "/student/referral", label: "Referrals", icon: MessageSquare },
  ];

  const links = user?.role === "super_admin"
    ? superAdminLinks
    : user?.role === "room_admin"
      ? roomAdminLinks
      : studentLinks;

  if (!user) return null;

  const isActive = (href: string, exact?: boolean) => {
    if (exact) return location === href;
    return location === href || location.startsWith(href + "/") || location.startsWith(href + "?");
  };

  return (
    <div className="w-64 h-screen bg-sidebar border-r border-sidebar-border flex flex-col text-sidebar-foreground flex-shrink-0">
      <div className="p-6 flex items-center gap-3">
        <div className="w-8 h-8 rounded bg-primary flex items-center justify-center text-primary-foreground">
          <Shield className="w-5 h-5" />
        </div>
        <h1 className="font-bold text-lg tracking-tight">Abdullah Academy</h1>
      </div>

      <nav className="flex-1 px-4 space-y-1 overflow-y-auto">
        {links.map((link) => {
          const Icon = link.icon;
          const active = isActive(link.href, link.exact);

          return (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "flex items-center gap-3 px-3 py-2 rounded-md transition-colors text-sm font-medium",
                active
                  ? "bg-sidebar-accent text-sidebar-accent-foreground"
                  : "text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground"
              )}
            >
              <Icon className="w-4 h-4" />
              {link.label}
              {link.href === "/student/ai-tutor" && (
                <span className="ml-auto text-xs px-1.5 py-0.5 rounded-full bg-accent/20 text-accent font-medium">AI</span>
              )}
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-sidebar-border">
        <div className="flex items-center gap-3 mb-4 px-2">
          <div className="w-8 h-8 rounded-full bg-accent flex items-center justify-center text-accent-foreground font-bold text-xs uppercase">
            {user.name.slice(0, 2)}
          </div>
          <div className="flex-1 overflow-hidden">
            <p className="text-sm font-medium truncate">{user.name}</p>
            <p className="text-xs text-muted-foreground truncate capitalize">{user.role.replace("_", " ")}</p>
          </div>
        </div>
        <button
          onClick={logout}
          className="w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium text-sidebar-foreground/70 hover:bg-destructive/10 hover:text-destructive transition-colors"
        >
          <LogOut className="w-4 h-4" />
          Log out
        </button>
      </div>
    </div>
  );
}
