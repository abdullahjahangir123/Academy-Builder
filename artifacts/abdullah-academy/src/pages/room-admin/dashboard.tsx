import { useEffect, useState } from "react";
import { Users, BookOpen, Video, BarChart2, Clock, CheckCircle2, TrendingUp, ArrowUpRight, UserPlus } from "lucide-react";
import { useLocation } from "wouter";
import { AppShell } from "@/components/layout/AppShell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { cn } from "@/lib/utils";

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

interface RoomDash {
  room: { id: number; name: string; subject: string; description: string; studentCount: number; courseCount: number };
  stats: { totalStudents: number; totalCourses: number; totalMeetings: number; pendingEnrollments: number; avgAttendance: number; avgProgress: number; recentActivity: Array<{ id: number; type: string; description: string; userName: string; createdAt: string }> };
  pendingEnrollments: Array<{ id: number; courseTitle: string; studentName: string; studentEmail: string; enrolledAt: string }>;
  upcomingMeetings: Array<{ id: number; title: string; scheduledAt: string; durationMinutes: number; meetingUrl: string; status: string }>;
  topStudents: Array<{ rank: number; userId: number; name: string; points: number; avatarUrl: string | null }>;
}

export default function RoomAdminDashboard() {
  const { token } = useAuth();
  const [, setLocation] = useLocation();
  const [data, setData] = useState<RoomDash | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchData = () => {
    fetch(`${BASE}/api/dashboard/room-admin`, { headers: { Authorization: `Bearer ${token}` } })
      .then((r) => r.json()).then(setData).catch(() => {}).finally(() => setLoading(false));
  };

  useEffect(() => { fetchData(); }, []);

  const approveEnrollment = async (id: number) => {
    await fetch(`${BASE}/api/enrollments/${id}/approve`, { method: "POST", headers: { Authorization: `Bearer ${token}` } });
    fetchData();
  };

  const stats = [
    { label: "Students", value: data?.stats.totalStudents, icon: Users, color: "text-blue-400", bg: "bg-blue-400/10" },
    { label: "Courses", value: data?.stats.totalCourses, icon: BookOpen, color: "text-violet-400", bg: "bg-violet-400/10" },
    { label: "Meetings", value: data?.stats.totalMeetings, icon: Video, color: "text-emerald-400", bg: "bg-emerald-400/10" },
    { label: "Avg Attendance", value: data?.stats.avgAttendance !== undefined ? `${data.stats.avgAttendance}%` : undefined, icon: BarChart2, color: "text-amber-400", bg: "bg-amber-400/10" },
  ];

  return (
    <AppShell title={data?.room?.name ?? "Room Dashboard"} subtitle={data?.room?.subject ?? ""}>
      <div className="p-6 space-y-6 fade-in-up">

        {/* Pending enrollments alert */}
        {!loading && (data?.pendingEnrollments.length ?? 0) > 0 && (
          <div className="p-4 rounded-xl border border-amber-500/30 bg-amber-500/5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <UserPlus className="w-4 h-4 text-amber-400" />
                <span className="text-sm font-semibold text-amber-300">{data!.pendingEnrollments.length} enrollment request(s) awaiting approval</span>
              </div>
            </div>
          </div>
        )}

        {/* Stats */}
        <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
          {loading
            ? [...Array(4)].map((_, i) => <div key={i} className="h-28 shimmer rounded-xl" />)
            : stats.map(({ label, value, icon: Icon, color, bg }) => (
              <Card key={label} className="card-hover">
                <CardContent className="p-5">
                  <div className="flex items-start justify-between mb-2">
                    <div className={cn("w-9 h-9 rounded-lg flex items-center justify-center", bg)}>
                      <Icon className={cn("w-4.5 h-4.5", color)} />
                    </div>
                  </div>
                  <p className={cn("text-2xl font-black", color)}>{loading ? "—" : value ?? 0}</p>
                  <p className="text-xs text-muted-foreground mt-0.5 font-medium">{label}</p>
                </CardContent>
              </Card>
            ))}
        </div>

        {/* Progress overview */}
        {data && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Card>
              <CardContent className="p-5">
                <div className="flex items-center justify-between mb-3">
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Avg. Course Progress</p>
                  <span className="text-sm font-black text-primary">{data.stats.avgProgress}%</span>
                </div>
                <div className="w-full h-2 bg-muted rounded-full overflow-hidden">
                  <div className="h-full rounded-full bg-gradient-to-r from-primary to-accent transition-all duration-1000" style={{ width: `${data.stats.avgProgress}%` }} />
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-5">
                <div className="flex items-center justify-between mb-3">
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Avg. Attendance Rate</p>
                  <span className="text-sm font-black text-emerald-400">{data.stats.avgAttendance}%</span>
                </div>
                <div className="w-full h-2 bg-muted rounded-full overflow-hidden">
                  <div className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-emerald-400 transition-all duration-1000" style={{ width: `${data.stats.avgAttendance}%` }} />
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          {/* Pending enrollments */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />Enrollment Requests
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {loading ? [...Array(3)].map((_, i) => <div key={i} className="h-14 shimmer rounded-lg" />) :
                (data?.pendingEnrollments ?? []).length === 0
                  ? <p className="text-xs text-muted-foreground text-center py-6">No pending requests</p>
                  : (data?.pendingEnrollments ?? []).slice(0, 4).map((e) => (
                    <div key={e.id} className="flex items-center gap-3 p-3 rounded-lg bg-muted/20 border border-border hover:border-primary/20 transition-all">
                      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-emerald-500/30 to-emerald-500/10 flex items-center justify-center text-xs font-bold text-emerald-400 uppercase flex-shrink-0">
                        {e.studentName.slice(0, 2)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-semibold truncate">{e.studentName}</p>
                        <p className="text-[10px] text-muted-foreground truncate">{e.courseTitle}</p>
                      </div>
                      <Button size="sm" variant="outline" className="h-7 text-xs shrink-0 hover:bg-emerald-500/10 hover:border-emerald-500/30 hover:text-emerald-400" onClick={() => approveEnrollment(e.id)}>
                        Approve
                      </Button>
                    </div>
                  ))}
            </CardContent>
          </Card>

          {/* Upcoming meetings */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold flex items-center gap-2">
                <Clock className="w-4 h-4 text-primary" />Upcoming Sessions
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {loading ? [...Array(2)].map((_, i) => <div key={i} className="h-16 shimmer rounded-lg" />) :
                (data?.upcomingMeetings ?? []).length === 0
                  ? <div className="text-center py-6"><Video className="w-8 h-8 text-muted-foreground/30 mx-auto mb-2" /><p className="text-xs text-muted-foreground">No upcoming meetings</p></div>
                  : (data?.upcomingMeetings ?? []).slice(0, 3).map((m) => (
                    <div key={m.id} className="p-3 rounded-lg border border-border hover:border-primary/30 transition-all group">
                      <div className="flex items-center gap-2 mb-1.5">
                        <div className="relative w-2 h-2 flex-shrink-0">
                          <div className="w-2 h-2 rounded-full bg-emerald-400" />
                        </div>
                        <p className="text-xs font-semibold truncate">{m.title}</p>
                      </div>
                      <div className="flex items-center gap-3 text-[10px] text-muted-foreground">
                        <span>{new Date(m.scheduledAt).toLocaleDateString("en", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })}</span>
                        <span className="px-1.5 py-0.5 rounded bg-muted font-medium">{m.durationMinutes}m</span>
                      </div>
                    </div>
                  ))}
            </CardContent>
          </Card>

          {/* Top students */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-amber-400" />Top Performers
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {loading ? [...Array(3)].map((_, i) => <div key={i} className="h-12 shimmer rounded-lg" />) :
                (data?.topStudents ?? []).length === 0
                  ? <p className="text-xs text-muted-foreground text-center py-6">No students yet</p>
                  : (data?.topStudents ?? []).slice(0, 5).map((s, i) => (
                    <div key={s.userId} className="flex items-center gap-3">
                      <span className={cn("w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-black flex-shrink-0", i === 0 ? "bg-yellow-400/20 text-yellow-400" : i === 1 ? "bg-slate-400/20 text-slate-300" : i === 2 ? "bg-orange-400/20 text-orange-400" : "bg-muted text-muted-foreground")}>
                        {i + 1}
                      </span>
                      <div className="w-7 h-7 rounded-full bg-gradient-to-br from-violet-500/30 to-violet-500/10 flex items-center justify-center text-[10px] font-bold text-violet-300 uppercase flex-shrink-0">
                        {s.name.slice(0, 2)}
                      </div>
                      <span className="flex-1 text-xs font-medium truncate">{s.name}</span>
                      <span className="text-xs font-black text-primary">{s.points}</span>
                    </div>
                  ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </AppShell>
  );
}
