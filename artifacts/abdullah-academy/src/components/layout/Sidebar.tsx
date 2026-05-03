import React, { useState } from "react";
import { Link, useLocation } from "wouter";
import {
  LayoutDashboard, Users, BookOpen, Video, BarChart2, GraduationCap,
  LogOut, Award, Layers, Brain, MessageSquare, ChevronLeft, ChevronRight,
  Megaphone, BarChart, Settings, Hash, Shield, Camera, Mail,
  Globe, Home, Info, Palette,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { cn } from "@/lib/utils";

interface NavLink {
  href: string;
  label: string;
  icon: React.ElementType;
  exact?: boolean;
  badge?: string;
}

interface NavSection {
  title?: string;
  links: NavLink[];
}

export function Sidebar() {
  const { user, logout } = useAuth();
  const [location] = useLocation();
  const [collapsed, setCollapsed] = useState(false);

  const superAdminSections: NavSection[] = [
    {
      links: [
        { href: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
        { href: "/admin/rooms", label: "Academy Rooms", icon: Layers },
        { href: "/admin/users", label: "User Management", icon: Users },
        { href: "/admin/referrals", label: "Leaderboards", icon: Award },
      ],
    },
    {
      title: "Website CMS",
      links: [
        { href: "/admin/website", label: "CMS Dashboard", icon: Globe, exact: true },
        { href: "/admin/website/courses", label: "Course Manager", icon: BookOpen },
        { href: "/admin/website/homepage", label: "Homepage", icon: Home },
        { href: "/admin/website/about", label: "About Page", icon: Info },
        { href: "/admin/website/theme", label: "Theme & Branding", icon: Palette },
      ],
    },
    {
      title: "Public Site",
      links: [
        { href: "/admin/inquiries", label: "Inquiries", icon: Mail },
        { href: "/admin/institute-settings", label: "Institute Info", icon: Settings },
      ],
    },
    {
      title: "Security",
      links: [
        { href: "/admin/audit-logs", label: "Audit Logs", icon: Shield },
      ],
    },
    {
      title: "Account",
      links: [
        { href: "/profile", label: "Profile Settings", icon: Settings },
      ],
    },
  ];

  const roomAdminSections: NavSection[] = [
    {
      links: [
        { href: "/room-admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
        { href: "/room-admin/courses", label: "Courses", icon: BookOpen },
        { href: "/room-admin/meetings", label: "Meetings", icon: Video },
        { href: "/room-admin/students", label: "Students", icon: Users },
        { href: "/room-admin/attendance", label: "Attendance", icon: BarChart2 },
      ],
    },
    {
      title: "Community",
      links: [
        { href: "/room-admin/chat", label: "Room Chat", icon: Hash },
        { href: "/room-admin/announcements", label: "Announcements", icon: Megaphone },
        { href: "/room-admin/polls", label: "Polls", icon: BarChart },
      ],
    },
    {
      title: "Account",
      links: [
        { href: "/profile", label: "Profile Settings", icon: Settings },
      ],
    },
  ];

  const studentSections: NavSection[] = [
    {
      links: [
        { href: "/student", label: "Dashboard", icon: LayoutDashboard, exact: true },
        { href: "/student/courses", label: "My Courses", icon: BookOpen },
        { href: "/student/meetings", label: "Live Sessions", icon: Video },
        { href: "/student/attendance", label: "Attendance", icon: Camera, badge: "AI" },
        { href: "/student/ai-tutor", label: "AI Tutor", icon: Brain, badge: "AI" },
        { href: "/student/leaderboard", label: "Leaderboard", icon: Award },
        { href: "/student/referral", label: "Referrals", icon: MessageSquare },
      ],
    },
    {
      title: "Community",
      links: [
        { href: "/student/chat", label: "Room Chat", icon: Hash },
        { href: "/student/announcements", label: "Announcements", icon: Megaphone },
        { href: "/student/polls", label: "Polls", icon: BarChart },
      ],
    },
    {
      title: "Account",
      links: [
        { href: "/profile", label: "Profile Settings", icon: Settings },
      ],
    },
  ];

  const sections = user?.role === "super_admin" ? superAdminSections
    : user?.role === "room_admin" ? roomAdminSections : studentSections;

  if (!user) return null;

  const isActive = (href: string, exact?: boolean) => {
    if (exact) return location === href;
    return location === href || location.startsWith(href + "/");
  };

  const roleGradient = user.role === "super_admin" ? "from-blue-500 to-blue-600"
    : user.role === "room_admin" ? "from-violet-500 to-violet-600" : "from-emerald-500 to-emerald-600";

  const roleLabel = user.role === "super_admin" ? "Super Admin"
    : user.role === "room_admin" ? "Room Admin" : "Student";

  return (
    <div className={cn(
      "h-screen bg-sidebar border-r border-sidebar-border flex flex-col text-sidebar-foreground flex-shrink-0 transition-all duration-300 ease-in-out relative",
      collapsed ? "w-[64px]" : "w-[240px]"
    )}>
      {/* Collapse toggle */}
      <button
        onClick={() => setCollapsed(!collapsed)}
        className="absolute -right-3 top-7 w-6 h-6 rounded-full bg-sidebar border border-sidebar-border flex items-center justify-center hover:bg-primary/20 hover:border-primary/40 transition-all duration-200 z-20 shadow-md"
      >
        {collapsed
          ? <ChevronRight className="w-3 h-3 text-sidebar-foreground/60" />
          : <ChevronLeft className="w-3 h-3 text-sidebar-foreground/60" />}
      </button>

      {/* Logo */}
      <div className={cn(
        "flex items-center gap-3 flex-shrink-0 overflow-hidden",
        collapsed ? "p-4 justify-center" : "p-5 pr-10"
      )}>
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-accent flex items-center justify-center flex-shrink-0 shadow-lg">
          <GraduationCap className="w-4 h-4 text-white" />
        </div>
        {!collapsed && (
          <div className="min-w-0">
            <p className="font-bold text-sm leading-tight">Abdullah Academy</p>
            <p className="text-[10px] text-sidebar-foreground/40 leading-tight mt-0.5">Learning Platform</p>
          </div>
        )}
      </div>

      <div className="mx-3 mb-2 h-px bg-sidebar-border" />

      {/* Nav */}
      <nav className="flex-1 px-2 overflow-y-auto overflow-x-hidden py-1 space-y-3">
        {sections.map((section, si) => (
          <div key={si}>
            {!collapsed && section.title && (
              <p className="text-[10px] font-bold text-sidebar-foreground/30 uppercase tracking-widest px-3 py-1.5">
                {section.title}
              </p>
            )}
            {!collapsed && si === 0 && (
              <p className="text-[10px] font-bold text-sidebar-foreground/30 uppercase tracking-widest px-3 py-1.5">
                Navigation
              </p>
            )}
            <div className="space-y-0.5">
              {section.links.map((link) => {
                const Icon = link.icon;
                const active = isActive(link.href, link.exact);
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    title={collapsed ? link.label : undefined}
                    className={cn(
                      "flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-150 text-sm font-medium group relative",
                      collapsed ? "justify-center" : "",
                      active
                        ? "bg-primary/15 text-primary"
                        : "text-sidebar-foreground/55 hover:bg-sidebar-accent hover:text-sidebar-foreground"
                    )}
                  >
                    {active && !collapsed && (
                      <span className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-5 bg-primary rounded-r-full" />
                    )}
                    <Icon className={cn(
                      "flex-shrink-0 transition-transform duration-150 group-hover:scale-110",
                      collapsed ? "w-5 h-5" : "w-4 h-4"
                    )} />
                    {!collapsed && (
                      <>
                        <span className="flex-1 truncate">{link.label}</span>
                        {link.badge && (
                          <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-accent/20 text-accent font-bold border border-accent/20 leading-none">
                            {link.badge}
                          </span>
                        )}
                      </>
                    )}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Footer */}
      <div className="p-2">
        <div className="mb-2 mx-1 h-px bg-sidebar-border" />

        {/* User */}
        <Link href="/profile">
          <div className={cn(
            "flex items-center rounded-lg p-2.5 mb-1.5 bg-sidebar-accent/40 hover:bg-sidebar-accent cursor-pointer transition-colors",
            collapsed ? "justify-center" : "gap-3"
          )}>
            <div className={cn(
              "rounded-full bg-gradient-to-br flex items-center justify-center font-bold text-white uppercase flex-shrink-0",
              roleGradient,
              "w-8 h-8 text-xs"
            )}>
              {user.name.slice(0, 2)}
            </div>
            {!collapsed && (
              <div className="flex-1 min-w-0">
                <p className="text-xs font-semibold truncate">{user.name}</p>
                <p className="text-[10px] text-sidebar-foreground/40 truncate">{roleLabel}</p>
              </div>
            )}
          </div>
        </Link>

        <button
          onClick={logout}
          title={collapsed ? "Log out" : undefined}
          className={cn(
            "w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-sidebar-foreground/40 hover:bg-destructive/10 hover:text-destructive transition-all duration-150",
            collapsed ? "justify-center" : ""
          )}
        >
          <LogOut className={cn("flex-shrink-0", collapsed ? "w-5 h-5" : "w-4 h-4")} />
          {!collapsed && <span>Log out</span>}
        </button>
      </div>
    </div>
  );
}
