import { useEffect, useState } from "react";
import { BookOpen, Lock, CheckCircle, Play, ChevronRight, Clock } from "lucide-react";
import { useLocation } from "wouter";
import { AppShell } from "@/components/layout/AppShell";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuth } from "@/contexts/AuthContext";

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

interface Course {
  id: number; title: string; description: string; status: string;
  drip_enabled: boolean; lesson_count?: number; progress?: number;
  enrollment_status?: string; enrolled?: boolean;
}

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
    const res = await fetch(`${BASE}/api/enrollments`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ courseId }),
    });
    if (res.ok) {
      const course = available.find((c) => c.id === courseId);
      if (course) { setEnrolled([...enrolled, course]); setAvailable(available.filter((c) => c.id !== courseId)); }
    }
  };

  const CourseCard = ({ course, isEnrolled }: { course: Course; isEnrolled: boolean }) => (
    <Card
      className="hover:border-primary/40 transition-colors cursor-pointer group"
      onClick={() => isEnrolled && setLocation(`/student/courses/${course.id}`)}
    >
      <CardContent className="p-5 space-y-3">
        <div className="flex items-start justify-between gap-2">
          <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
            <BookOpen className="w-5 h-5 text-primary" />
          </div>
          <div className="flex items-center gap-1.5">
            {course.drip_enabled && <Badge variant="outline" className="text-xs">Drip</Badge>}
            {isEnrolled && <CheckCircle className="w-4 h-4 text-chart-3" />}
          </div>
        </div>
        <div>
          <h3 className="font-semibold text-sm">{course.title}</h3>
          <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{course.description}</p>
        </div>
        {isEnrolled ? (
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>{course.lesson_count ?? 0} lessons</span>
              <span className="text-primary font-medium">{Math.round(course.progress ?? 0)}%</span>
            </div>
            <Progress value={course.progress ?? 0} className="h-1.5" />
            <button className="w-full mt-1 flex items-center justify-center gap-1.5 text-xs text-primary font-medium hover:underline">
              <Play className="w-3 h-3" />Continue Learning
            </button>
          </div>
        ) : (
          <button
            onClick={(e) => { e.stopPropagation(); enroll(course.id); }}
            className="w-full mt-1 py-1.5 text-xs rounded-md bg-primary text-primary-foreground hover:bg-primary/90 transition-colors font-medium"
          >
            Enroll Free
          </button>
        )}
      </CardContent>
    </Card>
  );

  return (
    <AppShell>
      <div className="p-6 space-y-6">
        <div>
          <h1 className="text-2xl font-bold">Courses</h1>
          <p className="text-muted-foreground text-sm mt-1">Your learning library</p>
        </div>

        <Tabs defaultValue="enrolled">
          <TabsList>
            <TabsTrigger value="enrolled">My Courses ({enrolled.length})</TabsTrigger>
            <TabsTrigger value="available">Available ({available.length})</TabsTrigger>
          </TabsList>

          <TabsContent value="enrolled" className="mt-4">
            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {[1,2,3].map((i) => <div key={i} className="h-48 bg-card rounded-xl animate-pulse" />)}
              </div>
            ) : enrolled.length === 0 ? (
              <div className="text-center py-16">
                <BookOpen className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
                <p className="text-muted-foreground">You haven't enrolled in any courses yet.</p>
                <p className="text-sm text-muted-foreground mt-1">Check the "Available" tab to get started!</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {enrolled.map((c) => <CourseCard key={c.id} course={c} isEnrolled />)}
              </div>
            )}
          </TabsContent>

          <TabsContent value="available" className="mt-4">
            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {[1,2].map((i) => <div key={i} className="h-48 bg-card rounded-xl animate-pulse" />)}
              </div>
            ) : available.length === 0 ? (
              <div className="text-center py-16">
                <CheckCircle className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
                <p className="text-muted-foreground">You're enrolled in all available courses!</p>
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
