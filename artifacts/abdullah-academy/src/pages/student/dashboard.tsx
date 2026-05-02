import { useEffect, useState } from "react";
import { BookOpen, Video, Award, TrendingUp, Play, Clock, CheckCircle2, Brain } from "lucide-react";
import { useLocation } from "wouter";
import { AppShell } from "@/components/layout/AppShell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { useAuth } from "@/contexts/AuthContext";

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

interface StudentDash {
  enrolledCourses: number;
  completedLessons: number;
  points: number;
  rank: number;
  upcomingMeetings: Array<{ id: number; title: string; scheduled_at: string; meeting_url: string }>;
  recentCourses: Array<{ id: number; title: string; progress: number; lesson_count: number }>;
}

export default function StudentDashboard() {
  const { token, user } = useAuth();
  const [, setLocation] = useLocation();
  const [data, setData] = useState<StudentDash | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${BASE}/api/dashboard/student`, { headers: { Authorization: `Bearer ${token}` } })
      .then((r) => r.json()).then(setData).catch(() => {}).finally(() => setLoading(false));
  }, [token]);

  const stats = [
    { label: "Enrolled Courses", value: data?.enrolledCourses, icon: BookOpen, color: "text-primary", bg: "bg-primary/10" },
    { label: "Lessons Done", value: data?.completedLessons, icon: CheckCircle2, color: "text-chart-3", bg: "bg-chart-3/10" },
    { label: "My Points", value: data?.points ?? user?.points, icon: TrendingUp, color: "text-accent", bg: "bg-accent/10" },
    { label: "My Rank", value: data?.rank ? `#${data.rank}` : "—", icon: Award, color: "text-yellow-400", bg: "bg-yellow-400/10" },
  ];

  return (
    <AppShell>
      <div className="p-6 space-y-6">
        <div>
          <h1 className="text-2xl font-bold">Welcome back, {user?.name?.split(" ")[0]} 👋</h1>
          <p className="text-muted-foreground text-sm mt-1">Continue your learning journey</p>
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

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          <div className="xl:col-span-2 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold">My Courses</h2>
              <Button variant="ghost" size="sm" onClick={() => setLocation("/student/courses")} className="text-xs">View all</Button>
            </div>
            {loading ? (
              <div className="space-y-3">{[1,2].map((i) => <div key={i} className="h-24 bg-card rounded-xl animate-pulse" />)}</div>
            ) : (data?.recentCourses ?? []).length === 0 ? (
              <Card>
                <CardContent className="p-8 text-center">
                  <BookOpen className="w-10 h-10 text-muted-foreground mx-auto mb-2" />
                  <p className="text-sm text-muted-foreground">No courses enrolled yet</p>
                  <Button size="sm" className="mt-3" onClick={() => setLocation("/student/courses")}>Browse Courses</Button>
                </CardContent>
              </Card>
            ) : (
              (data?.recentCourses ?? []).map((c) => (
                <Card key={c.id} className="hover:border-primary/40 transition-colors cursor-pointer" onClick={() => setLocation(`/student/courses/${c.id}`)}>
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center">
                          <BookOpen className="w-4 h-4 text-primary" />
                        </div>
                        <p className="font-medium text-sm">{c.title}</p>
                      </div>
                      <span className="text-xs text-muted-foreground">{c.lesson_count} lessons</span>
                    </div>
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs text-muted-foreground">
                        <span>Progress</span>
                        <span className="font-medium text-primary">{Math.round(c.progress ?? 0)}%</span>
                      </div>
                      <Progress value={c.progress ?? 0} className="h-1.5" />
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold">Upcoming Sessions</h2>
              <Button variant="ghost" size="sm" onClick={() => setLocation("/student/meetings")} className="text-xs">View all</Button>
            </div>
            {loading ? (
              <div className="space-y-2">{[1,2].map((i) => <div key={i} className="h-20 bg-card rounded-xl animate-pulse" />)}</div>
            ) : (data?.upcomingMeetings ?? []).length === 0 ? (
              <Card>
                <CardContent className="p-6 text-center">
                  <Video className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
                  <p className="text-xs text-muted-foreground">No upcoming sessions</p>
                </CardContent>
              </Card>
            ) : (
              (data?.upcomingMeetings ?? []).map((m) => (
                <Card key={m.id} className="hover:border-primary/40 transition-colors">
                  <CardContent className="p-4">
                    <div className="flex items-center gap-2 mb-2">
                      <div className="w-2 h-2 rounded-full bg-chart-3 animate-pulse" />
                      <p className="text-sm font-medium">{m.title}</p>
                    </div>
                    <p className="text-xs text-muted-foreground">{new Date(m.scheduled_at).toLocaleString()}</p>
                    <Button size="sm" variant="outline" className="mt-2 w-full text-xs" onClick={() => window.open(m.meeting_url, "_blank")}>
                      <Play className="w-3 h-3 mr-1" />Join Session
                    </Button>
                  </CardContent>
                </Card>
              ))
            )}

            <Button className="w-full" variant="outline" onClick={() => setLocation("/student/ai-tutor")}>
              <Brain className="w-4 h-4 mr-2 text-accent" />Ask AI Tutor
            </Button>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
