import { useEffect, useState } from "react";
import { BookOpen, Video, Award, TrendingUp, Play, Clock, CheckCircle2, Brain, Zap, ArrowRight } from "lucide-react";
import { useLocation } from "wouter";
import { AppShell } from "@/components/layout/AppShell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/contexts/AuthContext";
import { cn } from "@/lib/utils";

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

interface StudentDash {
  user: { id: number; name: string; email: string; points: number; referralCode: string; roomId: number | null };
  enrolledCourses: Array<{ id: number; courseId: number; courseTitle: string; progressPercent: number; completedLessons: number; totalLessons: number; status: string }>;
  upcomingMeetings: Array<{ id: number; title: string; scheduledAt: string; meetingUrl: string; roomName: string; durationMinutes: number }>;
  points: number;
  rank: number | null;
  attendanceSummary: { totalMeetings: number; attended: number; attendanceRate: number };
}

const getBadge = (points: number) => {
  if (points >= 500) return { label: "Scholar", color: "text-purple-400 border-purple-400/30 bg-purple-400/10" };
  if (points >= 300) return { label: "Achiever", color: "text-blue-400 border-blue-400/30 bg-blue-400/10" };
  if (points >= 100) return { label: "Learner", color: "text-emerald-400 border-emerald-400/30 bg-emerald-400/10" };
  return { label: "Starter", color: "text-muted-foreground border-border bg-muted/20" };
};

export default function StudentDashboard() {
  const { token, user } = useAuth();
  const [, setLocation] = useLocation();
  const [data, setData] = useState<StudentDash | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${BASE}/api/dashboard/student`, { headers: { Authorization: `Bearer ${token}` } })
      .then((r) => r.json()).then(setData).catch(() => {}).finally(() => setLoading(false));
  }, [token]);

  const pts = data?.points ?? user?.points ?? 0;
  const badge = getBadge(pts);

  const stats = [
    { label: "Enrolled Courses", value: data?.enrolledCourses?.length ?? 0, icon: BookOpen, color: "text-blue-400", bg: "bg-blue-400/10" },
    { label: "Lessons Done", value: data?.enrolledCourses?.reduce((s, c) => s + c.completedLessons, 0) ?? 0, icon: CheckCircle2, color: "text-emerald-400", bg: "bg-emerald-400/10" },
    { label: "Total Points", value: pts, icon: TrendingUp, color: "text-violet-400", bg: "bg-violet-400/10" },
    { label: "My Rank", value: data?.rank ? `#${data.rank}` : "—", icon: Award, color: "text-amber-400", bg: "bg-amber-400/10" },
  ];

  return (
    <AppShell title={`Welcome, ${user?.name?.split(" ")[0] ?? "Student"}`} subtitle="Continue your learning journey">
      <div className="p-6 space-y-6 fade-in-up">

        {/* Hero banner */}
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary/20 via-accent/10 to-transparent border border-primary/20 p-6">
          <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-bl from-accent/10 to-transparent rounded-full -translate-y-1/2 translate-x-1/4" />
          <div className="relative z-10 flex items-center justify-between">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Zap className="w-4 h-4 text-amber-400" />
                <Badge variant="outline" className={cn("text-xs font-bold", badge.color)}>{badge.label}</Badge>
              </div>
              <p className="text-2xl font-black text-foreground">Keep it up, {user?.name?.split(" ")[0]}!</p>
              <p className="text-sm text-muted-foreground mt-1">You've earned <span className="text-primary font-bold">{pts} points</span> {data?.rank ? `· Ranked #${data.rank}` : ""}</p>
            </div>
            <Button onClick={() => setLocation("/student/ai-tutor")} className="gap-2 shrink-0">
              <Brain className="w-4 h-4" />Ask AI Tutor
            </Button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
          {loading
            ? [...Array(4)].map((_, i) => <div key={i} className="h-28 shimmer rounded-xl" />)
            : stats.map(({ label, value, icon: Icon, color, bg }) => (
              <Card key={label} className="card-hover">
                <CardContent className="p-5">
                  <div className={cn("w-9 h-9 rounded-lg flex items-center justify-center mb-3", bg)}>
                    <Icon className={cn("w-4 h-4", color)} />
                  </div>
                  <p className={cn("text-2xl font-black", color)}>{value}</p>
                  <p className="text-xs text-muted-foreground mt-0.5 font-medium">{label}</p>
                </CardContent>
              </Card>
            ))}
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          {/* My Courses */}
          <div className="xl:col-span-2 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold text-sm">My Courses</h2>
              <button onClick={() => setLocation("/student/courses")} className="text-xs text-primary hover:underline font-medium flex items-center gap-1">
                View all<ArrowRight className="w-3 h-3" />
              </button>
            </div>

            {loading
              ? [...Array(2)].map((_, i) => <div key={i} className="h-24 shimmer rounded-xl" />)
              : (data?.enrolledCourses ?? []).length === 0
                ? (
                  <Card>
                    <CardContent className="p-10 text-center">
                      <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mx-auto mb-3">
                        <BookOpen className="w-6 h-6 text-primary" />
                      </div>
                      <p className="text-sm font-semibold">No courses yet</p>
                      <p className="text-xs text-muted-foreground mt-1">Browse available courses and enroll</p>
                      <Button size="sm" className="mt-4" onClick={() => setLocation("/student/courses")}>Browse Courses</Button>
                    </CardContent>
                  </Card>
                )
                : (data?.enrolledCourses ?? []).filter((c) => c.status === "active").map((c) => (
                  <Card key={c.id} className="card-hover cursor-pointer" onClick={() => setLocation(`/student/courses/${c.courseId}`)}>
                    <CardContent className="p-4">
                      <div className="flex items-center gap-3 mb-3">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary/20 to-primary/10 flex items-center justify-center flex-shrink-0">
                          <BookOpen className="w-5 h-5 text-primary" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold text-sm truncate">{c.courseTitle}</p>
                          <p className="text-xs text-muted-foreground">{c.completedLessons} / {c.totalLessons} lessons</p>
                        </div>
                        <span className="text-xs font-black text-primary">{c.progressPercent}%</span>
                      </div>
                      <div className="w-full h-1.5 bg-muted rounded-full overflow-hidden">
                        <div className="h-full rounded-full bg-gradient-to-r from-primary to-accent transition-all duration-1000" style={{ width: `${c.progressPercent}%` }} />
                      </div>
                      {c.progressPercent > 0 && c.progressPercent < 100 && (
                        <button className="mt-2.5 flex items-center gap-1.5 text-xs text-primary font-semibold hover:gap-2.5 transition-all">
                          <Play className="w-3 h-3" />Continue Learning
                        </button>
                      )}
                    </CardContent>
                  </Card>
                ))}
          </div>

          {/* Right column */}
          <div className="space-y-4">
            {/* Upcoming sessions */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-semibold flex items-center gap-2">
                  <Video className="w-4 h-4 text-primary" />Live Sessions
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {loading
                  ? [...Array(2)].map((_, i) => <div key={i} className="h-16 shimmer rounded-lg" />)
                  : (data?.upcomingMeetings ?? []).length === 0
                    ? <div className="text-center py-4"><p className="text-xs text-muted-foreground">No upcoming sessions</p></div>
                    : (data?.upcomingMeetings ?? []).slice(0, 3).map((m) => (
                      <div key={m.id} className="p-3 rounded-lg border border-border hover:border-primary/30 transition-all">
                        <div className="flex items-center gap-2 mb-1.5">
                          <div className="relative w-2 h-2 flex-shrink-0">
                            <div className="w-2 h-2 rounded-full bg-emerald-400" />
                          </div>
                          <p className="text-xs font-semibold flex-1 truncate">{m.title}</p>
                        </div>
                        <p className="text-[10px] text-muted-foreground mb-2">{new Date(m.scheduledAt).toLocaleString("en", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })}</p>
                        <Button size="sm" variant="outline" className="w-full h-7 text-xs" onClick={() => window.open(m.meetingUrl, "_blank")}>
                          <Play className="w-3 h-3 mr-1" />Join Session
                        </Button>
                      </div>
                    ))}
              </CardContent>
            </Card>

            {/* Attendance */}
            {data?.attendanceSummary && (
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between mb-3">
                    <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Attendance</p>
                    <span className="text-sm font-black text-emerald-400">{data.attendanceSummary.attendanceRate}%</span>
                  </div>
                  <div className="w-full h-2 bg-muted rounded-full overflow-hidden mb-2">
                    <div className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-emerald-400 transition-all duration-1000" style={{ width: `${data.attendanceSummary.attendanceRate}%` }} />
                  </div>
                  <p className="text-[10px] text-muted-foreground">{data.attendanceSummary.attended} / {data.attendanceSummary.totalMeetings} sessions attended</p>
                </CardContent>
              </Card>
            )}

            <Button variant="outline" className="w-full gap-2" onClick={() => setLocation("/student/leaderboard")}>
              <Award className="w-4 h-4 text-amber-400" />View Leaderboard
            </Button>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
