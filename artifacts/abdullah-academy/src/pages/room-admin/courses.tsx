import { useEffect, useState } from "react";
import { Plus, BookOpen, Users, Clock, ChevronRight, ToggleRight, ToggleLeft, Droplets } from "lucide-react";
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
import { cn } from "@/lib/utils";

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");
interface Course { id: number; title: string; description: string; status: string; drip_enabled: boolean; enrollment_count?: number; lesson_count?: number; drip_interval_days?: number; created_at: string; }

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
    const res = await fetch(`${BASE}/api/courses`, { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` }, body: JSON.stringify(form) });
    if (res.ok) { toast({ title: "Course created!" }); setOpen(false); fetchCourses(); }
    else { const d = await res.json(); toast({ title: "Error", description: d.error, variant: "destructive" }); }
  };

  const togglePublish = async (course: Course, e: React.MouseEvent) => {
    e.stopPropagation();
    const newStatus = course.status === "published" ? "draft" : "published";
    const res = await fetch(`${BASE}/api/courses/${course.id}`, { method: "PATCH", headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` }, body: JSON.stringify({ status: newStatus }) });
    if (res.ok) { toast({ title: `Course ${newStatus}!` }); fetchCourses(); }
  };

  const published = courses.filter((c) => c.status === "published");
  const drafts = courses.filter((c) => c.status !== "published");

  return (
    <AppShell title="Courses" subtitle={`${courses.length} courses · ${published.length} published`}
      actions={
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button size="sm" className="gap-2"><Plus className="w-4 h-4" />New Course</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>Create New Course</DialogTitle></DialogHeader>
            <form onSubmit={handleCreate} className="space-y-4 mt-2">
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Title</Label>
                <Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="e.g. Advanced JavaScript" required className="h-10" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Description</Label>
                <Textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="What will students learn?" rows={3} />
              </div>
              <div className="flex items-center justify-between p-4 rounded-xl border border-border bg-muted/20">
                <div className="flex items-center gap-3">
                  <Droplets className="w-4 h-4 text-primary" />
                  <div>
                    <p className="text-sm font-semibold">Drip Content</p>
                    <p className="text-xs text-muted-foreground">Release lessons gradually over time</p>
                  </div>
                </div>
                <Switch checked={form.drip_enabled} onCheckedChange={(v) => setForm({ ...form, drip_enabled: v })} />
              </div>
              {form.drip_enabled && (
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Drip Interval (days)</Label>
                  <Input type="number" min={1} value={form.drip_interval_days} onChange={(e) => setForm({ ...form, drip_interval_days: +e.target.value })} className="h-10" />
                </div>
              )}
              <Button type="submit" className="w-full">Create Course</Button>
            </form>
          </DialogContent>
        </Dialog>
      }
    >
      <div className="p-6 space-y-5 fade-in-up">
        {loading ? (
          <div className="space-y-3">{[1,2,3].map((i) => <div key={i} className="h-24 shimmer rounded-xl" />)}</div>
        ) : courses.length === 0 ? (
          <div className="text-center py-20">
            <div className="w-14 h-14 rounded-2xl bg-muted/30 flex items-center justify-center mx-auto mb-3">
              <BookOpen className="w-7 h-7 text-muted-foreground/40" />
            </div>
            <p className="font-semibold text-muted-foreground">No courses yet</p>
            <p className="text-sm text-muted-foreground/60 mt-1">Create your first course to get started</p>
          </div>
        ) : (
          <>
            {published.length > 0 && (
              <div className="space-y-2">
                <p className="text-[11px] font-bold text-muted-foreground uppercase tracking-widest">Published ({published.length})</p>
                {published.map((course) => <CourseRow key={course.id} course={course} onClick={() => setLocation(`/room-admin/courses/${course.id}`)} onToggle={(e) => togglePublish(course, e)} />)}
              </div>
            )}
            {drafts.length > 0 && (
              <div className="space-y-2">
                <p className="text-[11px] font-bold text-muted-foreground uppercase tracking-widest">Drafts ({drafts.length})</p>
                {drafts.map((course) => <CourseRow key={course.id} course={course} onClick={() => setLocation(`/room-admin/courses/${course.id}`)} onToggle={(e) => togglePublish(course, e)} />)}
              </div>
            )}
          </>
        )}
      </div>
    </AppShell>
  );
}

function CourseRow({ course, onClick, onToggle }: { course: Course; onClick: () => void; onToggle: (e: React.MouseEvent) => void }) {
  return (
    <Card className="card-hover cursor-pointer" onClick={onClick}>
      <CardContent className="p-4 flex items-center gap-4">
        <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0", course.status === "published" ? "bg-primary/10" : "bg-muted/40")}>
          <BookOpen className={cn("w-5 h-5", course.status === "published" ? "text-primary" : "text-muted-foreground")} />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-0.5">
            <h3 className="font-semibold text-sm truncate">{course.title}</h3>
            {course.drip_enabled && (
              <span className="flex items-center gap-0.5 text-[10px] px-1.5 py-0.5 rounded border border-blue-400/20 bg-blue-400/10 text-blue-400 font-medium">
                <Droplets className="w-2.5 h-2.5" />Drip
              </span>
            )}
          </div>
          <p className="text-xs text-muted-foreground truncate">{course.description}</p>
          <div className="flex items-center gap-3 mt-1.5 text-[11px] text-muted-foreground">
            <span className="flex items-center gap-1"><Users className="w-3 h-3" />{course.enrollment_count ?? 0}</span>
            <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{course.lesson_count ?? 0} lessons</span>
          </div>
        </div>
        <div className="flex items-center gap-2 flex-shrink-0" onClick={(e) => e.stopPropagation()}>
          <Badge variant={course.status === "published" ? "default" : "secondary"} className="text-xs">
            {course.status}
          </Badge>
          <button
            className="p-1.5 rounded-lg hover:bg-muted/50 transition-colors"
            onClick={onToggle}
            title={course.status === "published" ? "Unpublish" : "Publish"}
          >
            {course.status === "published"
              ? <ToggleRight className="w-5 h-5 text-primary" />
              : <ToggleLeft className="w-5 h-5 text-muted-foreground" />}
          </button>
        </div>
        <ChevronRight className="w-4 h-4 text-muted-foreground flex-shrink-0" />
      </CardContent>
    </Card>
  );
}
