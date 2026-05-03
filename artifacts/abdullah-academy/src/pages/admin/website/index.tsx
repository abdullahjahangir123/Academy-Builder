import { useEffect, useState } from "react";
import { Link } from "wouter";
import { AppShell } from "@/components/layout/AppShell";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Globe, BookOpen, Home, Info, Palette, ArrowRight,
  CheckCircle2, Clock, TrendingUp, Eye, Zap,
} from "lucide-react";

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

const cmsModules = [
  {
    href: "/admin/website/courses",
    icon: BookOpen,
    color: "text-blue-400",
    bg: "bg-blue-400/10",
    border: "border-blue-400/20",
    title: "Course Manager",
    desc: "Add, edit, and reorder courses shown on the public website. Control admission status, pricing, and curriculum.",
    badge: "CRUD",
  },
  {
    href: "/admin/website/homepage",
    icon: Home,
    color: "text-violet-400",
    bg: "bg-violet-400/10",
    border: "border-violet-400/20",
    title: "Homepage Editor",
    desc: "Edit the hero headline, tagline, highlight boxes, stats counters, and call-to-action text.",
    badge: "Live Edit",
  },
  {
    href: "/admin/website/about",
    icon: Info,
    color: "text-emerald-400",
    bg: "bg-emerald-400/10",
    border: "border-emerald-400/20",
    title: "About Page",
    desc: "Update mission statement, stats (students, courses, placement rate), and team highlights.",
    badge: "Content",
  },
  {
    href: "/admin/website/theme",
    icon: Palette,
    color: "text-pink-400",
    bg: "bg-pink-400/10",
    border: "border-pink-400/20",
    title: "Theme & Branding",
    desc: "Customise primary and accent colours, site name, tagline, and footer branding.",
    badge: "Branding",
  },
];

export default function WebsiteCMSDashboard() {
  const [courseCount, setCourseCount] = useState<number | null>(null);

  useEffect(() => {
    fetch(`${BASE}/api/website/courses`)
      .then((r) => r.json())
      .then((d) => Array.isArray(d) && setCourseCount(d.length))
      .catch(() => {});
  }, []);

  return (
    <AppShell
      title="Website CMS"
      subtitle="Control every piece of public-facing content without touching code"
      actions={
        <a href="/" target="_blank" rel="noopener noreferrer">
          <button className="flex items-center gap-2 px-4 py-2 rounded-lg border border-white/10 bg-white/3 text-sm font-medium hover:bg-white/8 transition-colors">
            <Eye className="w-4 h-4" /> Preview Site
          </button>
        </a>
      }
    >
      <div className="p-6 space-y-6 fade-in-up">

        {/* Quick stats bar */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: "Public Courses", value: courseCount ?? "—", icon: BookOpen, color: "text-blue-400" },
            { label: "CMS Sections", value: "4", icon: Globe, color: "text-violet-400" },
            { label: "Live Edits", value: "Instant", icon: Zap, color: "text-amber-400" },
            { label: "Site Status", value: "Online", icon: CheckCircle2, color: "text-emerald-400" },
          ].map(({ label, value, icon: Icon, color }) => (
            <Card key={label} className="stat-card">
              <CardContent className="p-4 flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-white/5 flex items-center justify-center flex-shrink-0">
                  <Icon className={`w-4 h-4 ${color}`} />
                </div>
                <div>
                  <p className={`text-xl font-black ${color}`}>{value}</p>
                  <p className="text-xs text-muted-foreground">{label}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Info banner */}
        <div className="flex items-start gap-3 p-4 rounded-xl border border-primary/20 bg-primary/5">
          <TrendingUp className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
          <div>
            <p className="text-sm font-semibold text-primary">Live Content Management</p>
            <p className="text-xs text-muted-foreground mt-0.5">
              All changes made here are instantly reflected on the public website. Use the "Preview Site" button above to see changes in real time.
            </p>
          </div>
        </div>

        {/* CMS modules grid */}
        <div className="grid md:grid-cols-2 gap-4">
          {cmsModules.map(({ href, icon: Icon, color, bg, border, title, desc, badge }) => (
            <Link key={href} href={href}>
              <Card className={`card-hover cursor-pointer border-2 ${border} h-full transition-all duration-200 hover:shadow-lg`}>
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className={`w-12 h-12 rounded-2xl ${bg} flex items-center justify-center`}>
                      <Icon className={`w-6 h-6 ${color}`} />
                    </div>
                    <Badge variant="outline" className={`text-[10px] font-bold ${color} border-current/30`}>
                      {badge}
                    </Badge>
                  </div>
                  <h3 className="font-bold text-base mb-1.5">{title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed mb-4">{desc}</p>
                  <div className={`flex items-center gap-1 text-xs font-semibold ${color}`}>
                    Open Editor <ArrowRight className="w-3 h-3" />
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>

        {/* Recent changes placeholder */}
        <Card>
          <CardContent className="p-5">
            <div className="flex items-center gap-2 mb-4">
              <Clock className="w-4 h-4 text-muted-foreground" />
              <h3 className="text-sm font-semibold">Quick Actions</h3>
            </div>
            <div className="grid sm:grid-cols-3 gap-3">
              {[
                { label: "Add New Course", href: "/admin/website/courses", color: "text-blue-400" },
                { label: "Edit Homepage Hero", href: "/admin/website/homepage", color: "text-violet-400" },
                { label: "Update About Stats", href: "/admin/website/about", color: "text-emerald-400" },
              ].map(({ label, href, color }) => (
                <Link key={href} href={href}>
                  <button className={`w-full text-left px-4 py-3 rounded-xl border border-white/8 bg-white/3 hover:bg-white/6 transition-colors text-sm font-medium ${color} flex items-center justify-between group`}>
                    {label}
                    <ArrowRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </button>
                </Link>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
