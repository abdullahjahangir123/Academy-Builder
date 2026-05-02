import { useEffect, useState } from "react";
import { Plus, BookOpen, Users, Clock, ToggleLeft, ToggleRight, ChevronRight } from "lucide-react";
import { useLocation } from "wouter";
import { AppShell } from "@/components/layout/AppShell";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

interface Course {
  id: number; title: string; description: string; status: string;
  drip_enabled: boolean; enrollment_count?: number; lesson_count?: number;
  drip_interval_days?: number; created_at: string;
}

export default function RoomAdminCourses() {
  const { token } = useAuth();
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ title: "", description: "", drip_enabled: false, drip_interval_days: 7 });

  const fetchCourses = () => {
    fetch(`${BASE}/api/courses`, { headers: { Authorization: `Bearer ${token}` } })
      .then((r) => r.json()).then((d) => setCourses(d.courses || []))
      .catch(() => {}).finally(() => setLoading(false));
  };

  useEffect(() => { fetchCourses(); }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch(`${BASE}/api/courses`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify(form),
    });
    if (res.ok) { toast({ title: "Course created!" }); setOpen(false); fetchCourses(); }
    else { const d = await res.json(); toast({ title: "Error", description: d.error, variant: "destructive" }); }
  };

  const togglePublish = async (course: Course) => {
    const newStatus = course.status === "published" ? "draft" : "published";
    const res = await fetch(`${BASE}/api/courses/${course.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ status: newStatus }),
    });
    if (res.ok) { toast({ title: `Course ${newStatus}` }); fetchCourses(); }
  };

  return (
    <AppShell>
      <div className="p-6 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Courses</h1>
            <p className="text-muted-foreground text-sm mt-1">{courses.length} courses in your room</p>
          </div>
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button><Plus className="w-4 h-4 mr-2" />New Course</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader><DialogTitle>Create New Course</DialogTitle></DialogHeader>
              <form onSubmit={handleCreate} className="space-y-4 mt-2">
                <div className="space-y-2">
                  <Label>Title</Label>
                  <Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="e.g. Advanced JavaScript" required />
                </div>
                <div className="space-y-2">
                  <Label>Description</Label>
                  <Textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="What will students learn?" rows={3} />
                </div>
                <div className="flex items-center justify-between p-3 rounded-lg border border-border">
                  <div>
                    <p className="text-sm font-medium">Drip Content</p>
                    <p className="text-xs text-muted-foreground">Release lessons gradually over time</p>
                  </div>
                  <Switch checked={form.drip_enabled} onCheckedChange={(v) => setForm({ ...form, drip_enabled: v })} />
                </div>
                {form.drip_enabled && (
                  <div className="space-y-2">
                    <Label>Drip Interval (days)</Label>
                    <Input type="number" min={1} value={form.drip_interval_days} onChange={(e) => setForm({ ...form, drip_interval_days: +e.target.value })} />
                  </div>
                )}
                <Button type="submit" className="w-full">Create Course</Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {loading ? (
          <div className="space-y-3">{[1, 2, 3].map((i) => <div key={i} className="h-24 bg-card rounded-xl animate-pulse" />)}</div>
        ) : courses.length === 0 ? (
          <div className="text-center py-16">
            <BookOpen className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
            <p className="text-muted-foreground">No courses yet. Create your first course!</p>
          </div>
        ) : (
          <div className="space-y-3">
            {courses.map((course) => (
              <Card key={course.id} className="hover:border-primary/40 transition-colors cursor-pointer" onClick={() => setLocation(`/room-admin/courses/${course.id}`)}>
                <CardContent className="p-4 flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <BookOpen className="w-5 h-5 text-primary" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold text-sm truncate">{course.title}</h3>
                      {course.drip_enabled && <Badge variant="outline" className="text-xs shrink-0">Drip</Badge>}
                    </div>
                    <p className="text-xs text-muted-foreground mt-0.5 truncate">{course.description}</p>
                    <div className="flex items-center gap-3 mt-1.5 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1"><Users className="w-3 h-3" />{course.enrollment_count ?? 0} enrolled</span>
                      <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{course.lesson_count ?? 0} lessons</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0" onClick={(e) => e.stopPropagation()}>
                    <Badge variant={course.status === "published" ? "default" : "secondary"} className="text-xs">{course.status}</Badge>
                    <Button size="sm" variant="ghost" className="h-7 text-xs" onClick={() => togglePublish(course)}>
                      {course.status === "published" ? <ToggleRight className="w-4 h-4 text-chart-3" /> : <ToggleLeft className="w-4 h-4" />}
                    </Button>
                  </div>
                  <ChevronRight className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
