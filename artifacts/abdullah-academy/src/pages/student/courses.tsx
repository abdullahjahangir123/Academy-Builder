import { useEffect, useState } from "react";
import { BookOpen, CheckCircle, Play, ChevronRight, Sparkles } from "lucide-react";
import { useLocation } from "wouter";
import { AppShell } from "@/components/layout/AppShell";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuth } from "@/contexts/AuthContext";
import { cn } from "@/lib/utils";

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");
interface Course { id: number; title: string; description: string; status: string; drip_enabled: boolean; lesson_count?: number; progress?: number; enrollment_status?: string; enrolled?: boolean; }

export default function StudentCourses() {
  const { token } = useAuth();
  const [, setLocation] = useLocation();
  const [enrolled, setEnrolled] = useState<Course[]>([]);
  const [available, setAvailable] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch(`${BASE}/api/enrollments/my`, { headers: { Authorization: `Bearer ${token}` } }).then((r) => r.json()),
      fetch(`${BASE}/api/courses`, { headers: { Authorization: `Bearer ${token}` } }).then((r) => r.json()),
    ]).then(([e, c]) => {
      const enrolledIds = new Set((e.enrollments || []).map((en: { course_id: number }) => en.course_id));
      const allCourses: Course[] = c.courses || [];
      setEnrolled(allCourses.filter((c) => enrolledIds.has(c.id)));
      setAvailable(allCourses.filter((c) => !enrolledIds.has(c.id) && c.status === "published"));
    }).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const enroll = async (courseId: number) => {
    const res = await fetch(`${BASE}/api/enrollments`, { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` }, body: JSON.stringify({ courseId }) });
    if (res.ok) {
      const course = available.find((c) => c.id === courseId);
      if (course) { setEnrolled([...enrolled, course]); setAvailable(available.filter((c) => c.id !== courseId)); }
    }
  };

  const CourseCard = ({ course, isEnrolled }: { course: Course; isEnrolled: boolean }) => (
    <Card
      className={cn("card-hover", isEnrolled && "cursor-pointer")}
      onClick={() => isEnrolled && setLocation(`/student/courses/${course.id}`)}
    >
      <CardContent className="p-5 space-y-4">
        <div className="flex items-start gap-3">
          <div className={cn("w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0", isEnrolled ? "bg-primary/10" : "bg-muted/40")}>
            <BookOpen className={cn("w-6 h-6", isEnrolled ? "text-primary" : "text-muted-foreground")} />
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="font-bold text-sm leading-tight">{course.title}</h3>
            <div className="flex items-center gap-2 mt-1">
              {course.drip_enabled && <Badge variant="outline" className="text-[10px]">Drip</Badge>}
              {isEnrolled && <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />}
              <span className="text-[11px] text-muted-foreground">{course.lesson_count ?? 0} lessons</span>
            </div>
          </div>
        </div>

        <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">{course.description}</p>

        {isEnrolled ? (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] text-muted-foreground font-medium">Progress</span>
              <span className="text-xs font-black text-primary">{Math.round(course.progress ?? 0)}%</span>
            </div>
            <div className="w-full h-1.5 bg-muted rounded-full overflow-hidden">
              <div className="h-full rounded-full bg-gradient-to-r from-primary to-accent transition-all duration-700" style={{ width: `${course.progress ?? 0}%` }} />
            </div>
            <button className="flex items-center gap-1.5 text-xs text-primary font-semibold hover:gap-2.5 transition-all mt-1">
              <Play className="w-3 h-3" />Continue Learning<ChevronRight className="w-3 h-3" />
            </button>
          </div>
        ) : (
          <button
            onClick={(e) => { e.stopPropagation(); enroll(course.id); }}
            className="w-full py-2 text-xs font-bold rounded-lg bg-primary/10 text-primary hover:bg-primary hover:text-white border border-primary/20 hover:border-primary transition-all duration-200"
          >
            Enroll Free
          </button>
        )}
      </CardContent>
    </Card>
  );

  return (
    <AppShell title="Course Library" subtitle="Your learning library">
      <div className="p-6 space-y-5 fade-in-up">
        <Tabs defaultValue="enrolled">
          <TabsList className="h-9">
            <TabsTrigger value="enrolled" className="text-xs">My Courses ({enrolled.length})</TabsTrigger>
            <TabsTrigger value="available" className="text-xs">Available ({available.length})</TabsTrigger>
          </TabsList>

          <TabsContent value="enrolled" className="mt-5">
            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {[1,2,3].map((i) => <div key={i} className="h-52 shimmer rounded-xl" />)}
              </div>
            ) : enrolled.length === 0 ? (
              <div className="text-center py-16">
                <div className="w-14 h-14 rounded-2xl bg-muted/30 flex items-center justify-center mx-auto mb-3">
                  <BookOpen className="w-7 h-7 text-muted-foreground/40" />
                </div>
                <p className="font-semibold text-muted-foreground">No courses yet</p>
                <p className="text-sm text-muted-foreground/60 mt-1">Check the "Available" tab to get started!</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {enrolled.map((c) => <CourseCard key={c.id} course={c} isEnrolled />)}
              </div>
            )}
          </TabsContent>

          <TabsContent value="available" className="mt-5">
            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {[1,2].map((i) => <div key={i} className="h-52 shimmer rounded-xl" />)}
              </div>
            ) : available.length === 0 ? (
              <div className="text-center py-16">
                <div className="w-14 h-14 rounded-2xl bg-emerald-400/10 flex items-center justify-center mx-auto mb-3">
                  <CheckCircle className="w-7 h-7 text-emerald-400" />
                </div>
                <p className="font-semibold">You're all caught up!</p>
                <p className="text-sm text-muted-foreground mt-1">You're enrolled in all available courses.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {available.map((c) => <CourseCard key={c.id} course={c} isEnrolled={false} />)}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </AppShell>
  );
}
