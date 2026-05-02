import { useEffect, useState } from "react";
import { Users, BookOpen, Video, BarChart2, TrendingUp, Clock, CheckCircle2 } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/contexts/AuthContext";

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

interface RoomDashboard {
  room: { id: number; name: string; subject: string };
  totalStudents: number;
  totalCourses: number;
  upcomingMeetings: number;
  avgAttendance: number;
  recentEnrollments: Array<{ student_name: string; course_title: string; enrolled_at: string }>;
  upcomingMeetingsList: Array<{ id: number; title: string; scheduled_at: string; duration_minutes: number }>;
}

export default function RoomAdminDashboard() {
  const { token } = useAuth();
  const [data, setData] = useState<RoomDashboard | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${BASE}/api/dashboard/room-admin`, { headers: { Authorization: `Bearer ${token}` } })
      .then((r) => r.json())
      .then(setData)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [token]);

  const stats = [
    { label: "Students", value: data?.totalStudents, icon: Users, color: "text-primary", bg: "bg-primary/10" },
    { label: "Courses", value: data?.totalCourses, icon: BookOpen, color: "text-accent", bg: "bg-accent/10" },
    { label: "Upcoming Meetings", value: data?.upcomingMeetings, icon: Video, color: "text-chart-3", bg: "bg-chart-3/10" },
    { label: "Avg Attendance", value: data?.avgAttendance !== undefined ? `${data.avgAttendance}%` : undefined, icon: BarChart2, color: "text-chart-4", bg: "bg-chart-4/10" },
  ];

  return (
    <AppShell>
      <div className="p-6 space-y-6">
        <div>
          <h1 className="text-2xl font-bold">{data?.room?.name ?? "Room Dashboard"}</h1>
          <p className="text-muted-foreground text-sm mt-1">{data?.room?.subject ?? "Loading…"}</p>
        </div>

        <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
          {stats.map(({ label, value, icon: Icon, color, bg }) => (
            <Card key={label}>
              <CardContent className="p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">{label}</p>
                    <p className={`text-3xl font-bold mt-1 ${color}`}>{loading ? "—" : value ?? 0}</p>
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
            <CardHeader><CardTitle className="flex items-center gap-2 text-base"><CheckCircle2 className="w-4 h-4 text-chart-3" />Recent Enrollments</CardTitle></CardHeader>
            <CardContent className="space-y-2">
              {loading ? [...Array(4)].map((_, i) => <div key={i} className="h-10 bg-muted/30 rounded animate-pulse" />) :
                (data?.recentEnrollments ?? []).length === 0 ? <p className="text-sm text-muted-foreground py-4 text-center">No enrollments yet</p> :
                (data?.recentEnrollments ?? []).map((e, i) => (
                  <div key={i} className="flex items-center gap-3 p-2.5 rounded-lg hover:bg-muted/30 transition-colors">
                    <div className="w-8 h-8 rounded-full bg-chart-3/20 flex items-center justify-center text-xs font-bold text-chart-3 uppercase">{e.student_name.slice(0, 2)}</div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{e.student_name}</p>
                      <p className="text-xs text-muted-foreground truncate">{e.course_title}</p>
                    </div>
                    <span className="text-xs text-muted-foreground">{new Date(e.enrolled_at).toLocaleDateString()}</span>
                  </div>
                ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle className="flex items-center gap-2 text-base"><Clock className="w-4 h-4 text-primary" />Upcoming Meetings</CardTitle></CardHeader>
            <CardContent className="space-y-2">
              {loading ? [...Array(3)].map((_, i) => <div key={i} className="h-12 bg-muted/30 rounded animate-pulse" />) :
                (data?.upcomingMeetingsList ?? []).length === 0 ? <p className="text-sm text-muted-foreground py-4 text-center">No upcoming meetings</p> :
                (data?.upcomingMeetingsList ?? []).map((m) => (
                  <div key={m.id} className="p-3 rounded-lg border border-border hover:border-primary/40 transition-colors">
                    <p className="text-sm font-medium">{m.title}</p>
                    <div className="flex items-center gap-3 mt-1">
                      <span className="text-xs text-muted-foreground">{new Date(m.scheduled_at).toLocaleString()}</span>
                      <Badge variant="outline" className="text-xs">{m.duration_minutes} min</Badge>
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
