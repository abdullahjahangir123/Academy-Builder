import { useEffect, useState } from "react";
import { ArrowLeft, Play, CheckCircle2, Lock, Clock, Sparkles, ChevronRight } from "lucide-react";
import { useLocation, useParams } from "wouter";
import { AppShell } from "@/components/layout/AppShell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";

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
    const res = await fetch(`${BASE}/api/lessons/${lessonId}/complete`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) {
      toast({ title: "Lesson completed! +10 points" });
      fetchData();
    }
    setCompleting(false);
  };

  const completedCount = lessons.filter((l) => l.completed).length;
  const progress = lessons.length > 0 ? (completedCount / lessons.length) * 100 : 0;

  return (
    <AppShell>
      <div className="p-6 space-y-4">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="sm" onClick={() => setLocation("/student/courses")}>
            <ArrowLeft className="w-4 h-4 mr-1" />Back
          </Button>
          <div className="flex-1">
            <h1 className="text-xl font-bold">{course?.title ?? "Course"}</h1>
            <div className="flex items-center gap-3 mt-1">
              <Progress value={progress} className="h-1.5 flex-1 max-w-48" />
              <span className="text-xs text-muted-foreground">{completedCount}/{lessons.length} lessons</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          <div className="xl:col-span-1 space-y-2">
            <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">Lessons</h2>
            {loading ? [...Array(4)].map((_, i) => <div key={i} className="h-14 bg-card rounded-lg animate-pulse" />) :
              lessons.map((lesson, i) => (
                <button
                  key={lesson.id}
                  className={`w-full text-left p-3 rounded-lg border transition-all ${selectedLesson?.id === lesson.id ? "border-primary bg-primary/10" : "border-border hover:border-primary/40 hover:bg-muted/30"} ${lesson.locked ? "opacity-50 cursor-not-allowed" : ""}`}
                  onClick={() => !lesson.locked && setSelectedLesson(lesson)}
                  disabled={lesson.locked}
                >
                  <div className="flex items-center gap-3">
                    <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 ${lesson.completed ? "bg-chart-3/20 text-chart-3" : "bg-muted text-muted-foreground"}`}>
                      {lesson.completed ? <CheckCircle2 className="w-3.5 h-3.5" /> : lesson.locked ? <Lock className="w-3 h-3" /> : i + 1}
                    </span>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{lesson.title}</p>
                      <p className="text-xs text-muted-foreground">{lesson.duration_minutes} min</p>
                    </div>
                  </div>
                </button>
              ))
            }

            {quizzes.length > 0 && (
              <div className="pt-2">
                <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-2">Quizzes</h2>
                {quizzes.map((q) => (
                  <button
                    key={q.id}
                    className="w-full text-left p-3 rounded-lg border border-accent/30 bg-accent/5 hover:bg-accent/10 transition-colors"
                    onClick={() => setLocation(`/student/quiz/${q.id}`)}
                  >
                    <div className="flex items-center gap-3">
                      <Sparkles className="w-4 h-4 text-accent" />
                      <div>
                        <p className="text-sm font-medium">{q.title}</p>
                        <p className="text-xs text-muted-foreground">{(q.questions as unknown[]).length} questions</p>
                      </div>
                      <ChevronRight className="w-4 h-4 text-muted-foreground ml-auto" />
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="xl:col-span-2">
            {selectedLesson ? (
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">{selectedLesson.title}</CardTitle>
                  <div className="flex items-center gap-2">
                    <Clock className="w-3.5 h-3.5 text-muted-foreground" />
                    <span className="text-xs text-muted-foreground">{selectedLesson.duration_minutes} minutes</span>
                    {selectedLesson.completed && <Badge variant="outline" className="text-xs text-chart-3 border-chart-3/30">Completed</Badge>}
                  </div>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="prose prose-sm max-w-none text-foreground">
                    <p className="text-muted-foreground leading-relaxed whitespace-pre-wrap">{selectedLesson.content}</p>
                  </div>
                  {!selectedLesson.completed && !selectedLesson.locked && (
                    <Button onClick={() => completeLesson(selectedLesson.id)} disabled={completing} className="w-full">
                      {completing ? "Marking complete…" : "Mark as Complete +10 pts"}
                    </Button>
                  )}
                </CardContent>
              </Card>
            ) : (
              <Card>
                <CardContent className="p-12 text-center">
                  <Play className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
                  <p className="text-muted-foreground">Select a lesson to start learning</p>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </AppShell>
  );
}
