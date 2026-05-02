import { useEffect, useState } from "react";
import { ArrowLeft, Plus, GripVertical, Sparkles, Loader2, BookOpen, Clock, Zap } from "lucide-react";
import { useLocation, useParams } from "wouter";
import { AppShell } from "@/components/layout/AppShell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");
interface Lesson { id: number; title: string; content: string; order_index: number; drip_after_days: number; duration_minutes: number; }
interface Quiz { id: number; title: string; questions: Array<{ question: string; options: string[]; correctIndex: number; explanation: string }>; }

export default function CourseDetail() {
  const { id } = useParams<{ id: string }>();
  const [, setLocation] = useLocation();
  const { token } = useAuth();
  const { toast } = useToast();
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [course, setCourse] = useState<{ title: string; description: string } | null>(null);
  const [lessonOpen, setLessonOpen] = useState(false);
  const [generatingQuiz, setGeneratingQuiz] = useState(false);
  const [lessonForm, setLessonForm] = useState({ title: "", content: "", drip_after_days: 0, duration_minutes: 30 });

  const fetchData = () => {
    Promise.all([
      fetch(`${BASE}/api/courses/${id}`, { headers: { Authorization: `Bearer ${token}` } }).then((r) => r.json()),
      fetch(`${BASE}/api/lessons?courseId=${id}`, { headers: { Authorization: `Bearer ${token}` } }).then((r) => r.json()),
      fetch(`${BASE}/api/quizzes?courseId=${id}`, { headers: { Authorization: `Bearer ${token}` } }).then((r) => r.json()),
    ]).then(([c, l, q]) => {
      setCourse(c.course || c);
      setLessons(l.lessons || []);
      setQuizzes(q.quizzes || []);
    }).catch(() => {});
  };

  useEffect(() => { fetchData(); }, [id]);

  const addLesson = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch(`${BASE}/api/lessons`, { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` }, body: JSON.stringify({ ...lessonForm, courseId: +id }) });
    if (res.ok) { toast({ title: "Lesson added!" }); setLessonOpen(false); setLessonForm({ title: "", content: "", drip_after_days: 0, duration_minutes: 30 }); fetchData(); }
    else { const d = await res.json(); toast({ title: "Error", description: d.error, variant: "destructive" }); }
  };

  const generateQuiz = async () => {
    setGeneratingQuiz(true);
    const res = await fetch(`${BASE}/api/ai/generate-quiz`, { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` }, body: JSON.stringify({ courseId: +id, numQuestions: 5 }) });
    if (res.ok) { toast({ title: "Quiz generated with AI!" }); fetchData(); }
    else { const d = await res.json(); toast({ title: "Error", description: d.error, variant: "destructive" }); }
    setGeneratingQuiz(false);
  };

  const totalDuration = lessons.reduce((s, l) => s + (l.duration_minutes ?? 0), 0);

  return (
    <AppShell
      title={course?.title ?? "Course Detail"}
      subtitle={`${lessons.length} lessons · ${Math.round(totalDuration / 60 * 10) / 10}h total`}
      actions={
        <Button variant="ghost" size="sm" className="gap-1.5" onClick={() => setLocation("/room-admin/courses")}>
          <ArrowLeft className="w-4 h-4" />Back to Courses
        </Button>
      }
    >
      <div className="p-6 space-y-6 fade-in-up">
        {course?.description && (
          <p className="text-sm text-muted-foreground leading-relaxed">{course.description}</p>
        )}

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          {/* Lessons */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-3">
              <CardTitle className="text-sm font-semibold flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-primary" />Lessons ({lessons.length})
              </CardTitle>
              <Dialog open={lessonOpen} onOpenChange={setLessonOpen}>
                <DialogTrigger asChild>
                  <Button size="sm" className="gap-1.5 h-8"><Plus className="w-3.5 h-3.5" />Add</Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader><DialogTitle>Add Lesson</DialogTitle></DialogHeader>
                  <form onSubmit={addLesson} className="space-y-4 mt-2">
                    <div className="space-y-1.5">
                      <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Title</Label>
                      <Input value={lessonForm.title} onChange={(e) => setLessonForm({ ...lessonForm, title: e.target.value })} required className="h-10" placeholder="e.g. Introduction to Hooks" />
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Content</Label>
                      <Textarea value={lessonForm.content} onChange={(e) => setLessonForm({ ...lessonForm, content: e.target.value })} rows={5} placeholder="Lesson content and notes…" />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1.5">
                        <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Drip after (days)</Label>
                        <Input type="number" min={0} value={lessonForm.drip_after_days} onChange={(e) => setLessonForm({ ...lessonForm, drip_after_days: +e.target.value })} className="h-10" />
                      </div>
                      <div className="space-y-1.5">
                        <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Duration (min)</Label>
                        <Input type="number" min={1} value={lessonForm.duration_minutes} onChange={(e) => setLessonForm({ ...lessonForm, duration_minutes: +e.target.value })} className="h-10" />
                      </div>
                    </div>
                    <Button type="submit" className="w-full">Add Lesson</Button>
                  </form>
                </DialogContent>
              </Dialog>
            </CardHeader>
            <CardContent className="space-y-2">
              {lessons.length === 0 ? (
                <div className="text-center py-8">
                  <BookOpen className="w-10 h-10 text-muted-foreground/30 mx-auto mb-2" />
                  <p className="text-sm text-muted-foreground">No lessons yet. Add your first!</p>
                </div>
              ) : lessons.map((l, i) => (
                <div key={l.id} className="flex items-center gap-3 p-3 rounded-xl border border-border hover:border-primary/30 hover:bg-primary/5 transition-all group">
                  <GripVertical className="w-3.5 h-3.5 text-muted-foreground/40 flex-shrink-0 cursor-grab" />
                  <span className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center text-xs font-black text-primary flex-shrink-0">{i + 1}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{l.title}</p>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="flex items-center gap-1 text-[11px] text-muted-foreground">
                        <Clock className="w-3 h-3" />{l.duration_minutes}m
                      </span>
                      {l.drip_after_days > 0 && (
                        <Badge variant="outline" className="text-[10px] px-1.5 py-0">Day {l.drip_after_days}</Badge>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Quizzes */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-3">
              <CardTitle className="text-sm font-semibold flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-accent" />AI Quizzes ({quizzes.length})
              </CardTitle>
              <Button size="sm" variant="outline" className="gap-1.5 h-8" onClick={generateQuiz} disabled={generatingQuiz}>
                {generatingQuiz ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Zap className="w-3.5 h-3.5 text-accent" />}
                {generatingQuiz ? "Generating…" : "AI Generate"}
              </Button>
            </CardHeader>
            <CardContent className="space-y-2">
              {quizzes.length === 0 ? (
                <div className="text-center py-8">
                  <div className="w-14 h-14 rounded-2xl bg-accent/10 flex items-center justify-center mx-auto mb-3">
                    <Sparkles className="w-7 h-7 text-accent" />
                  </div>
                  <p className="text-sm font-semibold">No quizzes yet</p>
                  <p className="text-xs text-muted-foreground mt-1">Click "AI Generate" to create one instantly!</p>
                </div>
              ) : quizzes.map((q) => (
                <div key={q.id} className="p-4 rounded-xl border border-accent/20 bg-accent/5 hover:border-accent/40 transition-all">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-accent/15 flex items-center justify-center flex-shrink-0">
                      <Sparkles className="w-4 h-4 text-accent" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold">{q.title}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">{q.questions?.length ?? 0} questions · AI Generated</p>
                    </div>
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
