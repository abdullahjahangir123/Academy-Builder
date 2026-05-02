import { useEffect, useState } from "react";
import { Users, Layers, BookOpen, Activity, TrendingUp, Award, UserCheck, Video } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/contexts/AuthContext";

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

interface DashboardStats {
  totalStudents: number;
  totalAdmins: number;
  totalRooms: number;
  totalCourses: number;
  pendingEnrollments: number;
  topStudents: Array<{ id: number; name: string; points: number; role: string }>;
  recentActivity: Array<{ id: number; type: string; description: string; userName: string; createdAt: string }>;
}

const statCards = [
  { key: "totalStudents", label: "Total Students", icon: Users, color: "text-primary", bg: "bg-primary/10" },
  { key: "totalRooms", label: "Academy Rooms", icon: Layers, color: "text-accent", bg: "bg-accent/10" },
  { key: "totalCourses", label: "Total Courses", icon: BookOpen, color: "text-chart-3", bg: "bg-chart-3/10" },
  { key: "totalAdmins", label: "Room Admins", icon: UserCheck, color: "text-chart-5", bg: "bg-chart-5/10" },
];

export default function AdminDashboard() {
  const { token } = useAuth();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${BASE}/api/dashboard/super-admin`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((r) => r.json())
      .then(setStats)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [token]);

  const activityColor = (type: string) => {
    if (type.includes("created")) return "text-primary";
    if (type.includes("enrolled") || type.includes("enrollment")) return "text-chart-3";
    if (type.includes("published")) return "text-accent";
    if (type.includes("quiz")) return "text-chart-4";
    return "text-muted-foreground";
  };

  return (
    <AppShell>
      <div className="p-6 space-y-6">
        <div>
          <h1 className="text-2xl font-bold">Super Admin Dashboard</h1>
          <p className="text-muted-foreground text-sm mt-1">Platform overview & analytics</p>
        </div>

        <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
          {statCards.map(({ key, label, icon: Icon, color, bg }) => (
            <Card key={key}>
              <CardContent className="p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">{label}</p>
                    <p className={`text-3xl font-bold mt-1 ${color}`}>
                      {loading ? "—" : stats ? (stats[key as keyof DashboardStats] as number ?? 0) : 0}
                    </p>
                  </div>
                  <div className={`w-11 h-11 rounded-xl ${bg} flex items-center justify-center`}>
                    <Icon className={`w-5 h-5 ${color}`} />
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Award className="w-4 h-4 text-accent" />
                Top Students
              </CardTitle>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="space-y-3">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="h-10 bg-muted/30 rounded animate-pulse" />
                  ))}
                </div>
              ) : (
                <div className="space-y-2">
                  {(stats?.topStudents ?? []).slice(0, 6).map((s, i) => (
                    <div key={s.id} className="flex items-center gap-3 p-2 rounded-lg hover:bg-muted/30 transition-colors">
                      <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${i === 0 ? "bg-yellow-500/20 text-yellow-400" : i === 1 ? "bg-slate-400/20 text-slate-300" : i === 2 ? "bg-orange-500/20 text-orange-400" : "bg-muted text-muted-foreground"}`}>
                        {i + 1}
                      </span>
                      <div className="w-8 h-8 rounded-full bg-accent/20 flex items-center justify-center text-xs font-bold text-accent uppercase">
                        {s.name.slice(0, 2)}
                      </div>
                      <span className="flex-1 text-sm font-medium">{s.name}</span>
                      <div className="flex items-center gap-1 text-primary">
                        <TrendingUp className="w-3 h-3" />
                        <span className="text-sm font-bold">{s.points}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Activity className="w-4 h-4 text-primary" />
                Recent Activity
              </CardTitle>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="space-y-3">
                  {[1, 2, 3, 4].map((i) => (
                    <div key={i} className="h-10 bg-muted/30 rounded animate-pulse" />
                  ))}
                </div>
              ) : (
                <div className="space-y-2">
                  {(stats?.recentActivity ?? []).slice(0, 6).map((a) => (
                    <div key={a.id} className="flex items-start gap-3 p-2 rounded-lg hover:bg-muted/30 transition-colors">
                      <div className="w-2 h-2 mt-1.5 rounded-full bg-primary flex-shrink-0" />
                      <div className="flex-1 min-w-0">
                        <p className={`text-sm ${activityColor(a.type)}`}>{a.description}</p>
                        <p className="text-xs text-muted-foreground mt-0.5">
                          {a.userName} · {new Date(a.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </AppShell>
  );
}
