import { useEffect, useState } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import {
  Plus, Pencil, Trash2, X, BookOpen, CheckCircle2, Save,
  GripVertical, Eye, EyeOff, ChevronDown, ChevronUp,
} from "lucide-react";
import { cn } from "@/lib/utils";

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

interface PublicCourse {
  id: number;
  title: string;
  slug: string;
  category: string;
  description: string;
  duration: string;
  price: number;
  thumbnailGrad: string;
  thumbnailIcon: string;
  admissionOpen: boolean;
  outcomes: string[];
  curriculum: string[];
  sortOrder: number;
  isActive: boolean;
}

const GRAD_OPTIONS = [
  { label: "Blue", value: "from-blue-600 to-blue-800" },
  { label: "Indigo→Purple", value: "from-indigo-600 to-purple-700" },
  { label: "Pink→Rose", value: "from-pink-500 to-rose-600" },
  { label: "Orange→Red", value: "from-orange-500 to-red-600" },
  { label: "Cyan→Blue", value: "from-cyan-500 to-blue-600" },
  { label: "Purple→Indigo", value: "from-purple-600 to-indigo-700" },
  { label: "Teal→Cyan", value: "from-teal-500 to-cyan-600" },
  { label: "Green→Emerald", value: "from-green-500 to-emerald-600" },
  { label: "Yellow→Amber", value: "from-yellow-400 to-amber-500" },
  { label: "Red→Pink", value: "from-red-500 to-pink-600" },
];

const CATEGORY_OPTIONS = ["Development", "Designing", "Networking", "Vocational Training Courses"];

const EMPTY: Omit<PublicCourse, "id"> = {
  title: "", slug: "", category: "Development", description: "",
  duration: "3 months", price: 0,
  thumbnailGrad: "from-blue-600 to-blue-800", thumbnailIcon: "💻",
  admissionOpen: true, outcomes: [], curriculum: [], sortOrder: 0, isActive: true,
};

function toSlug(s: string) {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}

export default function WebsiteCoursesAdmin() {
  const { token } = useAuth();
  const { toast } = useToast();
  const [courses, setCourses] = useState<PublicCourse[]>([]);
  const [loading, setLoading] = useState(true);
  const [editId, setEditId] = useState<number | null>(null);
  const [form, setForm] = useState<Omit<PublicCourse, "id">>(EMPTY);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [outcomeInput, setOutcomeInput] = useState("");
  const [curriculumInput, setCurriculumInput] = useState("");

  const headers = { "Content-Type": "application/json", Authorization: `Bearer ${token}` };

  const load = () => {
    setLoading(true);
    fetch(`${BASE}/api/admin/website/courses`, { headers })
      .then((r) => r.json())
      .then((d) => Array.isArray(d) && setCourses(d))
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const openNew = () => {
    setEditId(null);
    setForm({ ...EMPTY });
    setOutcomeInput("");
    setCurriculumInput("");
    setShowForm(true);
  };

  const openEdit = (c: PublicCourse) => {
    setEditId(c.id);
    setForm({ ...c });
    setOutcomeInput("");
    setCurriculumInput("");
    setShowForm(true);
  };

  const set = <K extends keyof typeof form>(k: K, v: typeof form[K]) =>
    setForm((p) => ({ ...p, [k]: v }));

  const save = async () => {
    if (!form.title || !form.slug) {
      toast({ title: "Title and slug are required", variant: "destructive" });
      return;
    }
    setSaving(true);
    try {
      const url = editId
        ? `${BASE}/api/admin/website/courses/${editId}`
        : `${BASE}/api/admin/website/courses`;
      const method = editId ? "PUT" : "POST";
      const r = await fetch(url, { method, headers, body: JSON.stringify(form) });
      if (!r.ok) throw new Error("Save failed");
      toast({ title: editId ? "Course updated!" : "Course created!" });
      setShowForm(false);
      load();
    } catch {
      toast({ title: "Save failed", variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  const deleteCourse = async (id: number) => {
    if (!confirm("Delete this course from the public website?")) return;
    await fetch(`${BASE}/api/admin/website/courses/${id}`, { method: "DELETE", headers });
    toast({ title: "Course deleted" });
    load();
  };

  const toggleActive = async (c: PublicCourse) => {
    await fetch(`${BASE}/api/admin/website/courses/${c.id}`, {
      method: "PUT", headers,
      body: JSON.stringify({ ...c, isActive: !c.isActive }),
    });
    load();
  };

  const addOutcome = () => {
    if (!outcomeInput.trim()) return;
    set("outcomes", [...form.outcomes, outcomeInput.trim()]);
    setOutcomeInput("");
  };

  const addCurriculum = () => {
    if (!curriculumInput.trim()) return;
    set("curriculum", [...form.curriculum, curriculumInput.trim()]);
    setCurriculumInput("");
  };

  return (
    <AppShell
      title="Course Manager"
      subtitle="Manage all public-facing courses on the website"
      actions={
        <Button onClick={openNew} size="sm">
          <Plus className="w-4 h-4 mr-2" /> Add Course
        </Button>
      }
    >
      <div className="p-6 space-y-6 fade-in-up">

        {/* Form panel */}
        {showForm && (
          <Card className="border-2 border-primary/30 bg-primary/3">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-base font-bold">{editId ? "Edit Course" : "New Course"}</h3>
                <button onClick={() => setShowForm(false)} className="p-1 rounded-lg hover:bg-white/10 transition-colors">
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid md:grid-cols-2 gap-5">
                {/* Title */}
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Title *</label>
                  <Input
                    value={form.title}
                    onChange={(e) => {
                      set("title", e.target.value);
                      if (!editId) set("slug", toSlug(e.target.value));
                    }}
                    placeholder="e.g. Web Development Bootcamp"
                    className="h-10"
                  />
                </div>
                {/* Slug */}
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Slug *</label>
                  <Input
                    value={form.slug}
                    onChange={(e) => set("slug", toSlug(e.target.value))}
                    placeholder="web-development-bootcamp"
                    className="h-10 font-mono text-sm"
                  />
                </div>
                {/* Category */}
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Category</label>
                  <select
                    value={form.category}
                    onChange={(e) => set("category", e.target.value)}
                    className="w-full h-10 px-3 rounded-md border border-input bg-background text-sm"
                  >
                    {CATEGORY_OPTIONS.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                {/* Duration */}
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Duration</label>
                  <Input value={form.duration} onChange={(e) => set("duration", e.target.value)} placeholder="3 months" className="h-10" />
                </div>
                {/* Price */}
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Price (Rs.)</label>
                  <Input type="number" value={form.price} onChange={(e) => set("price", Number(e.target.value))} placeholder="25000" className="h-10" />
                </div>
                {/* Sort Order */}
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Sort Order</label>
                  <Input type="number" value={form.sortOrder} onChange={(e) => set("sortOrder", Number(e.target.value))} placeholder="0" className="h-10" />
                </div>
                {/* Thumbnail Icon */}
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Thumbnail Icon (emoji)</label>
                  <Input value={form.thumbnailIcon} onChange={(e) => set("thumbnailIcon", e.target.value)} placeholder="💻" className="h-10 text-xl" />
                </div>
                {/* Gradient */}
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Card Color</label>
                  <select
                    value={form.thumbnailGrad}
                    onChange={(e) => set("thumbnailGrad", e.target.value)}
                    className="w-full h-10 px-3 rounded-md border border-input bg-background text-sm"
                  >
                    {GRAD_OPTIONS.map((g) => <option key={g.value} value={g.value}>{g.label}</option>)}
                  </select>
                </div>

                {/* Description */}
                <div className="md:col-span-2 space-y-1.5">
                  <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Description</label>
                  <Textarea value={form.description} onChange={(e) => set("description", e.target.value)} rows={3} placeholder="Short course description for the course card..." />
                </div>

                {/* Toggles */}
                <div className="flex items-center gap-6">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" checked={form.admissionOpen} onChange={(e) => set("admissionOpen", e.target.checked)} className="rounded" />
                    <span className="text-sm font-medium">Admission Open</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" checked={form.isActive} onChange={(e) => set("isActive", e.target.checked)} className="rounded" />
                    <span className="text-sm font-medium">Active (visible)</span>
                  </label>
                </div>

                {/* Preview card */}
                <div className="flex justify-center items-center">
                  <div className={`w-32 h-20 rounded-xl bg-gradient-to-br ${form.thumbnailGrad} flex items-center justify-center text-3xl shadow-lg`}>
                    {form.thumbnailIcon}
                  </div>
                </div>

                {/* Outcomes */}
                <div className="md:col-span-2 space-y-2">
                  <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Learning Outcomes</label>
                  <div className="flex gap-2">
                    <Input value={outcomeInput} onChange={(e) => setOutcomeInput(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addOutcome())}
                      placeholder="e.g. Build full-stack web apps" className="h-9" />
                    <Button type="button" size="sm" variant="outline" onClick={addOutcome}>Add</Button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {form.outcomes.map((o, i) => (
                      <span key={i} className="flex items-center gap-1 px-2 py-1 rounded-full bg-emerald-500/10 text-emerald-400 text-xs border border-emerald-500/20">
                        <CheckCircle2 className="w-3 h-3" />{o}
                        <button onClick={() => set("outcomes", form.outcomes.filter((_, j) => j !== i))} className="ml-1 hover:text-red-400"><X className="w-3 h-3" /></button>
                      </span>
                    ))}
                  </div>
                </div>

                {/* Curriculum */}
                <div className="md:col-span-2 space-y-2">
                  <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Curriculum Modules</label>
                  <div className="flex gap-2">
                    <Input value={curriculumInput} onChange={(e) => setCurriculumInput(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addCurriculum())}
                      placeholder="e.g. Module 1: HTML & CSS Fundamentals" className="h-9" />
                    <Button type="button" size="sm" variant="outline" onClick={addCurriculum}>Add</Button>
                  </div>
                  <div className="space-y-1">
                    {form.curriculum.map((m, i) => (
                      <div key={i} className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/3 border border-white/8 text-sm">
                        <GripVertical className="w-3 h-3 text-muted-foreground/40" />
                        <span className="flex-1">{m}</span>
                        <button onClick={() => set("curriculum", form.curriculum.filter((_, j) => j !== i))} className="hover:text-red-400 text-muted-foreground"><X className="w-3 h-3" /></button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex gap-3 mt-6 pt-5 border-t border-white/8">
                <Button onClick={save} disabled={saving} className="gap-2">
                  <Save className="w-4 h-4" />{saving ? "Saving…" : editId ? "Save Changes" : "Create Course"}
                </Button>
                <Button variant="outline" onClick={() => setShowForm(false)}>Cancel</Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Course list */}
        {loading ? (
          <div className="space-y-3">
            {[...Array(4)].map((_, i) => <div key={i} className="h-24 shimmer rounded-xl" />)}
          </div>
        ) : courses.length === 0 ? (
          <Card>
            <CardContent className="p-12 text-center">
              <BookOpen className="w-12 h-12 text-muted-foreground/20 mx-auto mb-3" />
              <p className="text-sm font-medium text-muted-foreground">No courses yet</p>
              <p className="text-xs text-muted-foreground/60 mt-1">Click "Add Course" to create your first public course</p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {courses.map((c) => (
              <Card key={c.id} className={cn("card-hover", !c.isActive && "opacity-60")}>
                <CardContent className="p-4">
                  <div className="flex items-center gap-4">
                    {/* Thumbnail preview */}
                    <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${c.thumbnailGrad} flex items-center justify-center text-2xl flex-shrink-0`}>
                      {c.thumbnailIcon}
                    </div>
                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-0.5">
                        <h3 className="text-sm font-semibold truncate">{c.title}</h3>
                        {c.admissionOpen && (
                          <Badge variant="outline" className="text-[10px] text-red-400 border-red-400/30 bg-red-400/5 shrink-0">ADMISSION OPEN</Badge>
                        )}
                        {!c.isActive && (
                          <Badge variant="outline" className="text-[10px] text-muted-foreground shrink-0">HIDDEN</Badge>
                        )}
                      </div>
                      <div className="flex items-center gap-3 text-xs text-muted-foreground">
                        <span>{c.category}</span>
                        <span>·</span>
                        <span>{c.duration}</span>
                        <span>·</span>
                        <span>Rs. {c.price.toLocaleString()}</span>
                        <span>·</span>
                        <span className="font-mono text-[10px]">/courses/{c.slug}</span>
                      </div>
                    </div>
                    {/* Actions */}
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <button
                        onClick={() => toggleActive(c)}
                        title={c.isActive ? "Hide from website" : "Show on website"}
                        className="p-2 rounded-lg hover:bg-white/8 transition-colors text-muted-foreground hover:text-foreground"
                      >
                        {c.isActive ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                      </button>
                      <button
                        onClick={() => openEdit(c)}
                        className="p-2 rounded-lg hover:bg-primary/10 text-muted-foreground hover:text-primary transition-colors"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => deleteCourse(c.id)}
                        className="p-2 rounded-lg hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
