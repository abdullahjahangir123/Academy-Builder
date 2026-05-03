import { useEffect, useState } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { Save, Plus, X, RefreshCw, Eye } from "lucide-react";

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

interface HomepageContent {
  heroBadge: string;
  heroTitle: string;
  heroHighlight: string;
  heroSubtitle: string;
  heroCta1: string;
  heroCta2: string;
  highlights: Array<{ title: string; desc: string }>;
  stats: Array<{ value: number; suffix: string; label: string }>;
  whyUsTitle: string;
  whyUsSubtitle: string;
  testimonials: Array<{ name: string; course: string; text: string }>;
  ctaTitle: string;
  ctaSubtitle: string;
}

const DEFAULTS: HomepageContent = {
  heroBadge: "Why Choose AI Academy?",
  heroTitle: "Empowering You with",
  heroHighlight: "World-Class IT Training",
  heroSubtitle: "Learn from expert instructors, build real projects, and launch your career with modern hands-on courses designed for today's job market.",
  heroCta1: "Browse Courses",
  heroCta2: "Admissions Open",
  highlights: [
    { title: "Affordable & Accessible", desc: "Education for All" },
    { title: "150+ Startups", desc: "Launched Globally" },
    { title: "Recognized by Cisco", desc: "& Global Tech Giants" },
    { title: "Pakistan's Largest IT", desc: "Training Provider" },
  ],
  stats: [
    { value: 500, suffix: "+", label: "Students Trained" },
    { value: 20, suffix: "+", label: "Expert Courses" },
    { value: 15, suffix: "+", label: "Instructors" },
    { value: 95, suffix: "%", label: "Job Placement" },
  ],
  whyUsTitle: "Why Choose AI Academy?",
  whyUsSubtitle: "We go beyond lectures — here's what sets us apart.",
  testimonials: [
    { name: "Ayesha K.", course: "Web Development", text: "AI Academy gave me the confidence and practical skills to land my first dev job within 2 months of graduating." },
    { name: "Hamza R.", course: "Data Science", text: "The instructors are brilliant — real industry people who know exactly what employers look for." },
    { name: "Mariam S.", course: "UI/UX Design", text: "Beautiful platform, structured lessons, and an amazing community. Best investment I've made." },
    { name: "Usman T.", course: "AI & ML", text: "The AI Tutor feature alone is worth it. I could ask questions at midnight and always got clear answers." },
  ],
  ctaTitle: "Ready to Transform Your Career?",
  ctaSubtitle: "Join hundreds of successful graduates who started their tech journey at AI Academy.",
};

export default function HomepageEditor() {
  const { token } = useAuth();
  const { toast } = useToast();
  const [content, setContent] = useState<HomepageContent>(DEFAULTS);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [tab, setTab] = useState<"hero" | "stats" | "testimonials" | "cta">("hero");

  const headers = { "Content-Type": "application/json", Authorization: `Bearer ${token}` };

  useEffect(() => {
    fetch(`${BASE}/api/website/content/homepage`, { headers })
      .then((r) => r.json())
      .then((d) => d && setContent({ ...DEFAULTS, ...d }))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const save = async () => {
    setSaving(true);
    try {
      const r = await fetch(`${BASE}/api/admin/website/content/homepage`, {
        method: "PUT", headers, body: JSON.stringify(content),
      });
      if (!r.ok) throw new Error();
      toast({ title: "Homepage updated!", description: "Changes are live on the public site." });
    } catch {
      toast({ title: "Save failed", variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  const set = <K extends keyof HomepageContent>(k: K, v: HomepageContent[K]) =>
    setContent((p) => ({ ...p, [k]: v }));

  const tabs = [
    { id: "hero", label: "Hero Section" },
    { id: "stats", label: "Stats & Highlights" },
    { id: "testimonials", label: "Testimonials" },
    { id: "cta", label: "CTA Banner" },
  ] as const;

  if (loading) return <AppShell title="Homepage Editor" subtitle="Edit all homepage sections"><div className="p-6"><div className="h-64 shimmer rounded-xl" /></div></AppShell>;

  return (
    <AppShell
      title="Homepage Editor"
      subtitle="Edit all public homepage content"
      actions={
        <div className="flex gap-2">
          <a href="/" target="_blank" rel="noopener noreferrer">
            <Button variant="outline" size="sm"><Eye className="w-4 h-4 mr-2" />Preview</Button>
          </a>
          <Button onClick={save} disabled={saving} size="sm">
            <Save className="w-4 h-4 mr-2" />{saving ? "Saving…" : "Save All"}
          </Button>
        </div>
      }
    >
      <div className="p-6 space-y-6 fade-in-up">
        {/* Tab bar */}
        <div className="flex gap-1 p-1 rounded-xl bg-muted w-fit">
          {tabs.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${tab === t.id ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"}`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Hero section */}
        {tab === "hero" && (
          <div className="space-y-4">
            <Card>
              <CardHeader className="pb-3"><CardTitle className="text-sm">Hero Text</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Badge Text</label>
                  <Input value={content.heroBadge} onChange={(e) => set("heroBadge", e.target.value)} placeholder="Why Choose AI Academy?" className="h-10" />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Hero Title Line 1</label>
                  <Input value={content.heroTitle} onChange={(e) => set("heroTitle", e.target.value)} placeholder="Empowering You with" className="h-10" />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Hero Highlight (gradient text)</label>
                  <Input value={content.heroHighlight} onChange={(e) => set("heroHighlight", e.target.value)} placeholder="World-Class IT Training" className="h-10" />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Hero Subtitle</label>
                  <Textarea value={content.heroSubtitle} onChange={(e) => set("heroSubtitle", e.target.value)} rows={3} placeholder="Learn from expert instructors..." />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">CTA Button 1</label>
                    <Input value={content.heroCta1} onChange={(e) => set("heroCta1", e.target.value)} placeholder="Browse Courses" className="h-10" />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">CTA Button 2</label>
                    <Input value={content.heroCta2} onChange={(e) => set("heroCta2", e.target.value)} placeholder="Admissions Open" className="h-10" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm flex items-center justify-between">
                  Highlight Boxes (4 boxes in hero)
                  <Button size="sm" variant="outline" onClick={() => set("highlights", [...content.highlights, { title: "", desc: "" }])}>
                    <Plus className="w-3.5 h-3.5 mr-1" />Add Box
                  </Button>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {content.highlights.map((h, i) => (
                  <div key={i} className="flex gap-3 items-start p-3 rounded-lg border border-white/8 bg-white/2">
                    <div className="flex-1 grid grid-cols-2 gap-3">
                      <Input value={h.title} onChange={(e) => set("highlights", content.highlights.map((x, j) => j === i ? { ...x, title: e.target.value } : x))} placeholder="Title" className="h-9 text-sm" />
                      <Input value={h.desc} onChange={(e) => set("highlights", content.highlights.map((x, j) => j === i ? { ...x, desc: e.target.value } : x))} placeholder="Description" className="h-9 text-sm" />
                    </div>
                    <button onClick={() => set("highlights", content.highlights.filter((_, j) => j !== i))} className="p-1.5 hover:text-destructive text-muted-foreground mt-0.5"><X className="w-3.5 h-3.5" /></button>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        )}

        {/* Stats */}
        {tab === "stats" && (
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm flex items-center justify-between">
                Animated Stats Bar
                <Button size="sm" variant="outline" onClick={() => set("stats", [...content.stats, { value: 0, suffix: "+", label: "New Stat" }])}>
                  <Plus className="w-3.5 h-3.5 mr-1" />Add Stat
                </Button>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {content.stats.map((s, i) => (
                <div key={i} className="flex gap-3 items-center p-3 rounded-lg border border-white/8 bg-white/2">
                  <div className="grid grid-cols-3 gap-3 flex-1">
                    <Input type="number" value={s.value} onChange={(e) => set("stats", content.stats.map((x, j) => j === i ? { ...x, value: Number(e.target.value) } : x))} placeholder="500" className="h-9 text-sm" />
                    <Input value={s.suffix} onChange={(e) => set("stats", content.stats.map((x, j) => j === i ? { ...x, suffix: e.target.value } : x))} placeholder="+" className="h-9 text-sm" />
                    <Input value={s.label} onChange={(e) => set("stats", content.stats.map((x, j) => j === i ? { ...x, label: e.target.value } : x))} placeholder="Students Trained" className="h-9 text-sm" />
                  </div>
                  <button onClick={() => set("stats", content.stats.filter((_, j) => j !== i))} className="p-1.5 hover:text-destructive text-muted-foreground"><X className="w-3.5 h-3.5" /></button>
                </div>
              ))}
              <p className="text-xs text-muted-foreground mt-2">Value + Suffix + Label — e.g. "500" "+" "Students Trained" → shows "500+ Students Trained"</p>
            </CardContent>
          </Card>
        )}

        {/* Testimonials */}
        {tab === "testimonials" && (
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm flex items-center justify-between">
                Student Testimonials
                <Button size="sm" variant="outline" onClick={() => set("testimonials", [...content.testimonials, { name: "", course: "", text: "" }])}>
                  <Plus className="w-3.5 h-3.5 mr-1" />Add
                </Button>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {content.testimonials.map((t, i) => (
                <div key={i} className="p-4 rounded-xl border border-white/8 bg-white/2 space-y-3">
                  <div className="flex gap-3">
                    <Input value={t.name} onChange={(e) => set("testimonials", content.testimonials.map((x, j) => j === i ? { ...x, name: e.target.value } : x))} placeholder="Student Name" className="h-9 text-sm" />
                    <Input value={t.course} onChange={(e) => set("testimonials", content.testimonials.map((x, j) => j === i ? { ...x, course: e.target.value } : x))} placeholder="Course" className="h-9 text-sm" />
                    <button onClick={() => set("testimonials", content.testimonials.filter((_, j) => j !== i))} className="p-1.5 hover:text-destructive text-muted-foreground flex-shrink-0"><X className="w-3.5 h-3.5" /></button>
                  </div>
                  <Textarea value={t.text} onChange={(e) => set("testimonials", content.testimonials.map((x, j) => j === i ? { ...x, text: e.target.value } : x))} rows={2} placeholder="Testimonial text..." />
                </div>
              ))}
            </CardContent>
          </Card>
        )}

        {/* CTA */}
        {tab === "cta" && (
          <Card>
            <CardHeader className="pb-3"><CardTitle className="text-sm">Call-to-Action Banner</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">CTA Title</label>
                <Input value={content.ctaTitle} onChange={(e) => set("ctaTitle", e.target.value)} placeholder="Ready to Transform Your Career?" className="h-10" />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">CTA Subtitle</label>
                <Textarea value={content.ctaSubtitle} onChange={(e) => set("ctaSubtitle", e.target.value)} rows={2} placeholder="Join hundreds of successful graduates..." />
              </div>
              <div className="p-4 rounded-xl border border-primary/20 bg-primary/5 text-sm text-muted-foreground">
                💡 The CTA banner always has two buttons: "Get Started Today" (→ /register) and "Browse All Courses" (→ /courses). Only the text above it changes.
              </div>
            </CardContent>
          </Card>
        )}

        <div className="flex gap-3 pt-2">
          <Button onClick={save} disabled={saving}>
            <Save className="w-4 h-4 mr-2" />{saving ? "Saving…" : "Save Homepage"}
          </Button>
          <Button variant="outline" onClick={() => setContent(DEFAULTS)}>
            <RefreshCw className="w-4 h-4 mr-2" />Reset to Defaults
          </Button>
        </div>
      </div>
    </AppShell>
  );
}
