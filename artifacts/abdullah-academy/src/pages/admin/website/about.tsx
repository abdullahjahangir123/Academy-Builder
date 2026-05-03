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

interface AboutContent {
  heroBadge: string;
  heroTitle: string;
  heroHighlight: string;
  heroSubtitle: string;
  stats: Array<{ value: string; label: string }>;
  missionTitle: string;
  missionText: string;
  visionTitle: string;
  visionText: string;
  values: Array<{ title: string; desc: string }>;
  teamTitle: string;
  teamSubtitle: string;
}

const DEFAULTS: AboutContent = {
  heroBadge: "About AI Academy",
  heroTitle: "Education",
  heroHighlight: "Reimagined",
  heroSubtitle: "We are a modern, AI-powered learning institute built for the next generation of tech professionals. Everything we do — from curriculum design to live classes — is built around your success.",
  stats: [
    { value: "500+", label: "Students Trained" },
    { value: "10+", label: "Courses" },
    { value: "95%", label: "Job Placement" },
    { value: "15+", label: "Expert Teachers" },
  ],
  missionTitle: "Our Mission",
  missionText: "To provide accessible, high-quality, and industry-relevant IT education to every ambitious learner — regardless of background or location.",
  visionTitle: "Our Vision",
  visionText: "To become Pakistan's most trusted tech learning institution, empowering 10,000+ students annually with skills that matter in the global economy.",
  values: [
    { title: "Excellence", desc: "We maintain the highest standards in teaching and course design" },
    { title: "Accessibility", desc: "World-class education at fees everyone can afford" },
    { title: "Innovation", desc: "AI-powered tools and modern curriculum updated constantly" },
    { title: "Community", desc: "A supportive network of mentors, peers, and industry partners" },
  ],
  teamTitle: "Our Expert Faculty",
  teamSubtitle: "Taught by industry professionals with real-world experience",
};

export default function AboutEditor() {
  const { token } = useAuth();
  const { toast } = useToast();
  const [content, setContent] = useState<AboutContent>(DEFAULTS);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const headers = { "Content-Type": "application/json", Authorization: `Bearer ${token}` };

  useEffect(() => {
    fetch(`${BASE}/api/website/content/about`, { headers })
      .then((r) => r.json())
      .then((d) => d && setContent({ ...DEFAULTS, ...d }))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const save = async () => {
    setSaving(true);
    try {
      const r = await fetch(`${BASE}/api/admin/website/content/about`, {
        method: "PUT", headers, body: JSON.stringify(content),
      });
      if (!r.ok) throw new Error();
      toast({ title: "About page updated!", description: "Changes are live on the public site." });
    } catch {
      toast({ title: "Save failed", variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  const set = <K extends keyof AboutContent>(k: K, v: AboutContent[K]) =>
    setContent((p) => ({ ...p, [k]: v }));

  if (loading) return <AppShell title="About Page Editor" subtitle=""><div className="p-6"><div className="h-64 shimmer rounded-xl" /></div></AppShell>;

  return (
    <AppShell
      title="About Page Editor"
      subtitle="Update mission, vision, stats and team info"
      actions={
        <div className="flex gap-2">
          <a href="/about" target="_blank" rel="noopener noreferrer">
            <Button variant="outline" size="sm"><Eye className="w-4 h-4 mr-2" />Preview</Button>
          </a>
          <Button onClick={save} disabled={saving} size="sm">
            <Save className="w-4 h-4 mr-2" />{saving ? "Saving…" : "Save"}
          </Button>
        </div>
      }
    >
      <div className="p-6 space-y-6 fade-in-up">

        {/* Hero */}
        <Card>
          <CardHeader className="pb-3"><CardTitle className="text-sm">Hero Section</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Badge Text</label>
              <Input value={content.heroBadge} onChange={(e) => set("heroBadge", e.target.value)} placeholder="About AI Academy" className="h-10" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Title</label>
                <Input value={content.heroTitle} onChange={(e) => set("heroTitle", e.target.value)} placeholder="Education" className="h-10" />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Highlight (gradient)</label>
                <Input value={content.heroHighlight} onChange={(e) => set("heroHighlight", e.target.value)} placeholder="Reimagined" className="h-10" />
              </div>
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Subtitle</label>
              <Textarea value={content.heroSubtitle} onChange={(e) => set("heroSubtitle", e.target.value)} rows={3} />
            </div>
          </CardContent>
        </Card>

        {/* Stats */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm flex items-center justify-between">
              Stats Bar
              <Button size="sm" variant="outline" onClick={() => set("stats", [...content.stats, { value: "0+", label: "New Stat" }])}>
                <Plus className="w-3.5 h-3.5 mr-1" />Add
              </Button>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {content.stats.map((s, i) => (
              <div key={i} className="flex gap-3 items-center p-3 rounded-lg border border-white/8 bg-white/2">
                <div className="grid grid-cols-2 gap-3 flex-1">
                  <Input value={s.value} onChange={(e) => set("stats", content.stats.map((x, j) => j === i ? { ...x, value: e.target.value } : x))} placeholder="500+" className="h-9 text-sm font-bold" />
                  <Input value={s.label} onChange={(e) => set("stats", content.stats.map((x, j) => j === i ? { ...x, label: e.target.value } : x))} placeholder="Students Trained" className="h-9 text-sm" />
                </div>
                <button onClick={() => set("stats", content.stats.filter((_, j) => j !== i))} className="p-1.5 hover:text-destructive text-muted-foreground"><X className="w-3.5 h-3.5" /></button>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Mission & Vision */}
        <div className="grid md:grid-cols-2 gap-4">
          <Card>
            <CardHeader className="pb-3"><CardTitle className="text-sm">Mission</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              <Input value={content.missionTitle} onChange={(e) => set("missionTitle", e.target.value)} placeholder="Our Mission" className="h-10" />
              <Textarea value={content.missionText} onChange={(e) => set("missionText", e.target.value)} rows={4} placeholder="Our mission statement..." />
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-3"><CardTitle className="text-sm">Vision</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              <Input value={content.visionTitle} onChange={(e) => set("visionTitle", e.target.value)} placeholder="Our Vision" className="h-10" />
              <Textarea value={content.visionText} onChange={(e) => set("visionText", e.target.value)} rows={4} placeholder="Our vision statement..." />
            </CardContent>
          </Card>
        </div>

        {/* Values */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm flex items-center justify-between">
              Core Values
              <Button size="sm" variant="outline" onClick={() => set("values", [...content.values, { title: "", desc: "" }])}>
                <Plus className="w-3.5 h-3.5 mr-1" />Add Value
              </Button>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {content.values.map((v, i) => (
              <div key={i} className="flex gap-3 items-start p-3 rounded-lg border border-white/8 bg-white/2">
                <div className="flex-1 grid grid-cols-2 gap-3">
                  <Input value={v.title} onChange={(e) => set("values", content.values.map((x, j) => j === i ? { ...x, title: e.target.value } : x))} placeholder="Value name" className="h-9 text-sm" />
                  <Input value={v.desc} onChange={(e) => set("values", content.values.map((x, j) => j === i ? { ...x, desc: e.target.value } : x))} placeholder="Description" className="h-9 text-sm" />
                </div>
                <button onClick={() => set("values", content.values.filter((_, j) => j !== i))} className="p-1.5 hover:text-destructive text-muted-foreground mt-0.5"><X className="w-3.5 h-3.5" /></button>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Team header */}
        <Card>
          <CardHeader className="pb-3"><CardTitle className="text-sm">Faculty Section Header</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            <Input value={content.teamTitle} onChange={(e) => set("teamTitle", e.target.value)} placeholder="Our Expert Faculty" className="h-10" />
            <Input value={content.teamSubtitle} onChange={(e) => set("teamSubtitle", e.target.value)} placeholder="Taught by industry professionals..." className="h-10" />
          </CardContent>
        </Card>

        <div className="flex gap-3 pt-2">
          <Button onClick={save} disabled={saving}>
            <Save className="w-4 h-4 mr-2" />{saving ? "Saving…" : "Save About Page"}
          </Button>
          <Button variant="outline" onClick={() => setContent(DEFAULTS)}>
            <RefreshCw className="w-4 h-4 mr-2" />Reset to Defaults
          </Button>
        </div>
      </div>
    </AppShell>
  );
}
