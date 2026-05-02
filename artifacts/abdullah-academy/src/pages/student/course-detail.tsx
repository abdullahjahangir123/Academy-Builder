import { useEffect, useState } from "react";
import { ArrowLeft, CheckCircle2, Lock, Clock, Sparkles, ChevronRight, Play, BookOpen } from "lucide-react";
import { useLocation, useParams } from "wouter";
import { AppShell } from "@/components/layout/AppShell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { cn } from "@/lib/utils";

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");
interface Lesson { id: number; title: string; content: string; order_index: number; duration_minutes: number; drip_after_days: number; completed?: boolean; locked?: boolean; }
interface Quiz { id: number; title: string; questions: unknown[]; }

export default function StudentCourseDetail() {
  const { id } = useParams<{ id: string }>();
  const [, setLocation] = useLocation();
  const { token } = useAuth();
  const { toast } = useToast();
  const [course, setCourse] = useState<{ title: string; description: string } | null>(null);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [selectedLesson, setSelectedLesson] = useState<Lesson | null>(null);
  const [loading, setLoading] = useState(true);
  const [completing, setCompleting] = useState(false);

  const fetchData = () => {
    Promise.all([
      fetch(`${BASE}/api/courses/${id}`, { headers: { Authorization: `Bearer ${token}` } }).then((r) => r.json()),
      fetch(`${BASE}/api/lessons?courseId=${id}`, { headers: { Authorization: `Bearer ${token}` } }).then((r) => r.json()),
      fetch(`${BASE}/api/quizzes?courseId=${id}`, { headers: { Authorization: `Bearer ${token}` } }).then((r) => r.json()),
    ]).then(([c, l, q]) => {
      setCourse(c.course || c);
      const lessonList: Lesson[] = l.lessons || [];
      setLessons(lessonList);
      if (lessonList.length > 0 && !selectedLesson) setSelectedLesson(lessonList[0]);
      setQuizzes(q.quizzes || []);
    }).catch(() => {}).finally(() => setLoading(false));
  };

  useEffect(() => { fetchData(); }, [id]);

  const completeLesson = async (lessonId: number) => {
    setCompleting(true);
    const res = await fetch(`${BASE}/api/lessons/${lessonId}/complete`, { method: "POST", headers: { Authorization: `Bearer ${token}` } });
    if (res.ok) { toast({ title: "Lesson completed! +10 points earned" }); fetchData(); }
    setCompleting(false);
  };

  const completedCount = lessons.filter((l) => l.completed).length;
  const progress = lessons.length > 0 ? (completedCount / lessons.length) * 100 : 0;

  return (
    <AppShell
      title={course?.title ?? "Course"}
      subtitle={`${completedCount}/${lessons.length} lessons · ${Math.round(progress)}% complete`}
      actions={
        <Button variant="ghost" size="sm" className="gap-1.5" onClick={() => setLocation("/student/courses")}>
          <ArrowLeft className="w-4 h-4" />Back
        </Button>
      }
    >
      <div className="p-6 fade-in-up">
        {/* Progress bar */}
        <div className="mb-6 p-4 rounded-xl border border-border bg-card">
          <div className="flex items-center justify-between mb-2">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Course Progress</p>
            <span className="text-sm font-black text-primary">{Math.round(progress)}%</span>
          </div>
          <div className="w-full h-2 bg-muted rounded-full overflow-hidden">
            <div className="h-full rounded-full bg-gradient-to-r from-primary to-accent transition-all duration-700" style={{ width: `${progress}%` }} />
          </div>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          {/* Lesson list */}
          <div className="xl:col-span-1 space-y-2">
            <p className="text-[11px] font-bold text-muted-foreground uppercase tracking-widest mb-3">Lessons</p>
            {loading ? [...Array(4)].map((_, i) => <div key={i} className="h-14 shimmer rounded-xl" />) :
              lessons.map((lesson, i) => (
                <button
                  key={lesson.id}
                  className={cn(
                    "w-full text-left p-3 rounded-xl border transition-all duration-150",
                    selectedLesson?.id === lesson.id ? "border-primary/50 bg-primary/10 shadow-sm" : "border-border hover:border-primary/30 hover:bg-muted/30",
                    lesson.locked ? "opacity-40 cursor-not-allowed" : "cursor-pointer"
                  )}
                  onClick={() => !lesson.locked && setSelectedLesson(lesson)}
                  disabled={lesson.locked}
                >
                  <div className="flex items-center gap-3">
                    <span className={cn(
                      "w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0",
                      lesson.completed ? "bg-emerald-400/20 text-emerald-400" : selectedLesson?.id === lesson.id ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
                    )}>
                      {lesson.completed ? <CheckCircle2 className="w-4 h-4" /> : lesson.locked ? <Lock className="w-3 h-3" /> : i + 1}
                    </span>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold truncate">{lesson.title}</p>
                      <p className="text-[11px] text-muted-foreground flex items-center gap-1 mt-0.5">
                        <Clock className="w-2.5 h-2.5" />{lesson.duration_minutes} min
                      </p>
                    </div>
                  </div>
                </button>
              ))}

            {quizzes.length > 0 && (
              <div className="pt-3">
                <p className="text-[11px] font-bold text-muted-foreground uppercase tracking-widest mb-2">Quizzes</p>
                {quizzes.map((q) => (
                  <button key={q.id} className="w-full text-left p-3 rounded-xl border border-accent/30 bg-accent/5 hover:bg-accent/10 transition-all" onClick={() => setLocation(`/student/quiz/${q.id}`)}>
                    <div className="flex items-center gap-3">
                      <Sparkles className="w-4 h-4 text-accent flex-shrink-0" />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold truncate">{q.title}</p>
                        <p className="text-[11px] text-muted-foreground">{(q.questions as unknown[]).length} questions</p>
                      </div>
                      <ChevronRight className="w-4 h-4 text-muted-foreground" />
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Lesson content */}
          <div className="xl:col-span-2">
            {selectedLesson ? (
              <Card>
                <CardHeader className="border-b border-border pb-4">
                  <div className="flex items-start gap-3">
                    <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                      <Play className="w-4 h-4 text-primary" />
                    </div>
                    <div>
                      <CardTitle className="text-base leading-tight">{selectedLesson.title}</CardTitle>
                      <div className="flex items-center gap-3 mt-1.5">
                        <span className="flex items-center gap-1 text-xs text-muted-foreground">
                          <Clock className="w-3 h-3" />{selectedLesson.duration_minutes} minutes
                        </span>
                        {selectedLesson.completed && (
                          <Badge variant="outline" className="text-[10px] text-emerald-400 border-emerald-400/30 bg-emerald-400/10">
                            <CheckCircle2 className="w-3 h-3 mr-1" />Completed
                          </Badge>
                        )}
                      </div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="pt-5 space-y-6">
                  <div className="prose prose-sm max-w-none">
                    <p className="text-sm text-muted-foreground leading-7 whitespace-pre-wrap">{selectedLesson.content || "No content available for this lesson yet."}</p>
                  </div>
                  {!selectedLesson.completed && !selectedLesson.locked && (
                    <Button onClick={() => completeLesson(selectedLesson.id)} disabled={completing} className="w-full gap-2">
                      <CheckCircle2 className="w-4 h-4" />
                      {completing ? "Marking complete…" : "Mark as Complete · Earn +10 points"}
                    </Button>
                  )}
                  {selectedLesson.completed && (
                    <div className="flex items-center justify-center gap-2 p-3 rounded-xl bg-emerald-400/10 border border-emerald-400/20 text-emerald-400 text-sm font-semibold">
                      <CheckCircle2 className="w-4 h-4" />Lesson completed!
                    </div>
                  )}
                </CardContent>
              </Card>
            ) : (
              <Card>
                <CardContent className="p-16 text-center">
                  <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
                    <BookOpen className="w-7 h-7 text-primary" />
                  </div>
                  <p className="font-semibold text-muted-foreground">Select a lesson to start learning</p>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </AppShell>
  );
}
