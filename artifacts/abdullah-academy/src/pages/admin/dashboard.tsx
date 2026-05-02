import { useEffect, useState } from "react";
import { Users, Layers, BookOpen, UserCheck, TrendingUp, Activity, Award, ArrowUpRight, Building2 } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/contexts/AuthContext";
import { cn } from "@/lib/utils";

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

interface Room { id: number; name: string; subject: string; adminName: string | null; studentCount: number; courseCount: number; }
interface Stats {
  totalStudents: number; totalAdmins: number; totalRooms: number; totalCourses: number;
  totalRevenue: number; pendingAdminApprovals: number; pendingEnrollments: number;
  roomsOverview: Room[];
  recentActivity: Array<{ id: number; type: string; description: string; userName: string; createdAt: string }>;
  monthlyGrowth: Array<{ month: string; students: number; revenue: number }>;
}

function MiniBarChart({ data, color = "#3b82f6" }: { data: number[]; color?: string }) {
  const max = Math.max(...data, 1);
  return (
    <div className="flex items-end gap-0.5 h-8">
      {data.map((v, i) => (
        <div
          key={i}
          className="flex-1 rounded-sm transition-all duration-500"
          style={{ height: `${Math.max(4, (v / max) * 100)}%`, background: color, opacity: i === data.length - 1 ? 1 : 0.4 + (i / data.length) * 0.5 }}
        />
      ))}
    </div>
  );
}

function StatCard({ label, value, icon: Icon, color, bg, trend, chart }: {
  label: string; value: number | string; icon: React.ElementType;
  color: string; bg: string; trend?: string; chart?: number[];
}) {
  return (
    <Card className="stat-card card-hover">
      <CardContent className="p-5">
        <div className="flex items-start justify-between mb-3">
          <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center", bg)}>
            <Icon className={cn("w-5 h-5", color)} />
          </div>
          {trend && (
            <span className="flex items-center gap-0.5 text-xs font-semibold text-emerald-400">
              <ArrowUpRight className="w-3 h-3" />{trend}
            </span>
          )}
        </div>
        <p className={cn("text-3xl font-black tracking-tight", color)}>{value}</p>
        <p className="text-xs text-muted-foreground mt-1 font-medium">{label}</p>
        {chart && <div className="mt-3"><MiniBarChart data={chart} color="currentColor" /></div>}
      </CardContent>
    </Card>
  );
}

export default function AdminDashboard() {
  const { token } = useAuth();
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${BASE}/api/dashboard/super-admin`, { headers: { Authorization: `Bearer ${token}` } })
      .then((r) => r.json()).then(setStats).catch(() => {}).finally(() => setLoading(false));
  }, [token]);

  const studentChart = stats?.monthlyGrowth?.map((m) => m.students) ?? [0];

  const statCards = [
    { label: "Total Students", value: stats?.totalStudents ?? 0, icon: Users, color: "text-blue-400", bg: "bg-blue-400/10", trend: "+12%", chart: studentChart },
    { label: "Academy Rooms", value: stats?.totalRooms ?? 0, icon: Layers, color: "text-violet-400", bg: "bg-violet-400/10" },
    { label: "Active Courses", value: stats?.totalCourses ?? 0, icon: BookOpen, color: "text-emerald-400", bg: "bg-emerald-400/10" },
    { label: "Room Admins", value: stats?.totalAdmins ?? 0, icon: UserCheck, color: "text-amber-400", bg: "bg-amber-400/10" },
  ];

  return (
    <AppShell title="Platform Overview" subtitle="Super Admin Control Panel">
      <div className="p-6 space-y-6 fade-in-up">

        {/* Pending alerts */}
        {!loading && ((stats?.pendingAdminApprovals ?? 0) > 0 || (stats?.pendingEnrollments ?? 0) > 0) && (
          <div className="flex items-center gap-3 p-4 rounded-xl border border-amber-500/30 bg-amber-500/5 text-amber-300">
            <span className="text-amber-400">⚠</span>
            <span className="text-sm font-medium">
              {stats?.pendingAdminApprovals ? `${stats.pendingAdminApprovals} admin approval(s) pending. ` : ""}
              {stats?.pendingEnrollments ? `${stats.pendingEnrollments} enrollment(s) pending.` : ""}
            </span>
          </div>
        )}

        {/* Stat cards */}
        <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
          {loading
            ? [...Array(4)].map((_, i) => <div key={i} className="h-36 rounded-xl shimmer" />)
            : statCards.map((s) => <StatCard key={s.label} {...s} />)}
        </div>

        {/* Monthly growth chart */}
        {stats?.monthlyGrowth && stats.monthlyGrowth.length > 0 && (
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-primary" />Student Growth — Last 6 Months
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-end gap-2 h-24">
                {stats.monthlyGrowth.map((m, i) => {
                  const max = Math.max(...stats.monthlyGrowth.map((x) => x.students), 1);
                  const h = Math.max(4, (m.students / max) * 100);
                  return (
                    <div key={m.month} className="flex-1 flex flex-col items-center gap-1 group">
                      <span className="text-[10px] text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity font-medium">{m.students}</span>
                      <div
                        className="w-full rounded-t-sm transition-all duration-700"
                        style={{
                          height: `${h}%`,
                          background: i === stats.monthlyGrowth.length - 1
                            ? "linear-gradient(to top, hsl(var(--primary)), hsl(var(--accent)))"
                            : "hsl(var(--primary) / 0.3)"
                        }}
                      />
                      <span className="text-[10px] text-muted-foreground font-medium">{m.month}</span>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        )}

        <div className="grid grid-cols-1 xl:grid-cols-5 gap-6">
          {/* Rooms Overview */}
          <Card className="xl:col-span-3">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold flex items-center gap-2">
                <Building2 className="w-4 h-4 text-violet-400" />Academy Rooms
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {loading
                ? [...Array(3)].map((_, i) => <div key={i} className="h-16 shimmer rounded-lg" />)
                : (stats?.roomsOverview ?? []).map((room) => (
                  <div key={room.id} className="flex items-center gap-4 p-3 rounded-xl border border-border hover:border-primary/30 hover:bg-primary/5 transition-all duration-150 group">
                    <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-violet-500/20 to-violet-500/10 flex items-center justify-center flex-shrink-0">
                      <Layers className="w-4 h-4 text-violet-400" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold truncate">{room.name}</p>
                      <p className="text-xs text-muted-foreground truncate">{room.subject} · {room.adminName ?? "No admin"}</p>
                    </div>
                    <div className="flex items-center gap-3 text-xs text-muted-foreground flex-shrink-0">
                      <span className="flex items-center gap-1"><Users className="w-3 h-3" />{room.studentCount}</span>
                      <span className="flex items-center gap-1"><BookOpen className="w-3 h-3" />{room.courseCount}</span>
                    </div>
                  </div>
                ))}
            </CardContent>
          </Card>

          {/* Recent Activity */}
          <Card className="xl:col-span-2">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold flex items-center gap-2">
                <Activity className="w-4 h-4 text-primary" />Recent Activity
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-1">
              {loading
                ? [...Array(5)].map((_, i) => <div key={i} className="h-12 shimmer rounded-lg" />)
                : (stats?.recentActivity ?? []).slice(0, 7).map((a) => (
                  <div key={a.id} className="flex items-start gap-3 py-2.5 border-b border-border/50 last:border-0">
                    <div className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium text-foreground/90 leading-snug">{a.description}</p>
                      <p className="text-[10px] text-muted-foreground mt-0.5">
                        {a.userName} · {new Date(a.createdAt).toLocaleDateString("en", { month: "short", day: "numeric" })}
                      </p>
                    </div>
                  </div>
                ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </AppShell>
  );
}
