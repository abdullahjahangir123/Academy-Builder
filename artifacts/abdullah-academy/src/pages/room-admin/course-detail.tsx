import { useEffect, useState } from "react";
import { ArrowLeft, Plus, GripVertical, Trash2, Sparkles, Loader2 } from "lucide-react";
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
    const res = await fetch(`${BASE}/api/lessons`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ ...lessonForm, courseId: +id }),
    });
    if (res.ok) { toast({ title: "Lesson added!" }); setLessonOpen(false); fetchData(); }
    else { const d = await res.json(); toast({ title: "Error", description: d.error, variant: "destructive" }); }
  };

  const generateQuiz = async () => {
    setGeneratingQuiz(true);
    const res = await fetch(`${BASE}/api/ai/generate-quiz`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ courseId: +id, numQuestions: 5 }),
    });
    if (res.ok) { toast({ title: "Quiz generated with AI!" }); fetchData(); }
    else { const d = await res.json(); toast({ title: "Error", description: d.error, variant: "destructive" }); }
    setGeneratingQuiz(false);
  };

  return (
    <AppShell>
      <div className="p-6 space-y-6">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="sm" onClick={() => setLocation("/room-admin/courses")}>
            <ArrowLeft className="w-4 h-4 mr-1" />Back
          </Button>
          <div>
            <h1 className="text-xl font-bold">{course?.title ?? "Course"}</h1>
            <p className="text-sm text-muted-foreground">{course?.description}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-base">Lessons</CardTitle>
              <Dialog open={lessonOpen} onOpenChange={setLessonOpen}>
                <DialogTrigger asChild>
                  <Button size="sm"><Plus className="w-3.5 h-3.5 mr-1" />Add Lesson</Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader><DialogTitle>Add Lesson</DialogTitle></DialogHeader>
                  <form onSubmit={addLesson} className="space-y-4 mt-2">
                    <div className="space-y-2"><Label>Title</Label><Input value={lessonForm.title} onChange={(e) => setLessonForm({ ...lessonForm, title: e.target.value })} required /></div>
                    <div className="space-y-2"><Label>Content</Label><Textarea value={lessonForm.content} onChange={(e) => setLessonForm({ ...lessonForm, content: e.target.value })} rows={4} /></div>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-2"><Label>Drip after (days)</Label><Input type="number" min={0} value={lessonForm.drip_after_days} onChange={(e) => setLessonForm({ ...lessonForm, drip_after_days: +e.target.value })} /></div>
                      <div className="space-y-2"><Label>Duration (min)</Label><Input type="number" min={1} value={lessonForm.duration_minutes} onChange={(e) => setLessonForm({ ...lessonForm, duration_minutes: +e.target.value })} /></div>
                    </div>
                    <Button type="submit" className="w-full">Add Lesson</Button>
                  </form>
                </DialogContent>
              </Dialog>
            </CardHeader>
            <CardContent className="space-y-2">
              {lessons.length === 0 ? <p className="text-sm text-muted-foreground text-center py-6">No lessons yet</p> :
                lessons.map((l, i) => (
                  <div key={l.id} className="flex items-center gap-3 p-3 rounded-lg border border-border hover:bg-muted/30 transition-colors">
                    <GripVertical className="w-4 h-4 text-muted-foreground" />
                    <span className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center text-xs font-bold text-primary">{i + 1}</span>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{l.title}</p>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="text-xs text-muted-foreground">{l.duration_minutes} min</span>
                        {l.drip_after_days > 0 && <Badge variant="outline" className="text-xs">Day {l.drip_after_days}</Badge>}
                      </div>
                    </div>
                  </div>
                ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-base">Quizzes</CardTitle>
              <Button size="sm" variant="outline" onClick={generateQuiz} disabled={generatingQuiz}>
                {generatingQuiz ? <Loader2 className="w-3.5 h-3.5 mr-1 animate-spin" /> : <Sparkles className="w-3.5 h-3.5 mr-1 text-accent" />}
                AI Generate
              </Button>
            </CardHeader>
            <CardContent className="space-y-2">
              {quizzes.length === 0 ? (
                <div className="text-center py-8">
                  <Sparkles className="w-8 h-8 text-accent mx-auto mb-2" />
                  <p className="text-sm text-muted-foreground">No quizzes yet.</p>
                  <p className="text-xs text-muted-foreground mt-1">Click "AI Generate" to create one automatically!</p>
                </div>
              ) : quizzes.map((q) => (
                <div key={q.id} className="p-3 rounded-lg border border-border">
                  <p className="text-sm font-medium">{q.title}</p>
                  <p className="text-xs text-muted-foreground mt-1">{q.questions?.length ?? 0} questions</p>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </AppShell>
  );
}
