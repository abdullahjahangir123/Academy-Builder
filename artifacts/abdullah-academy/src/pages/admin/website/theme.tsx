import { useEffect, useState } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { Save, RefreshCw, Palette, Check } from "lucide-react";
import { cn } from "@/lib/utils";

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

interface ThemeContent {
  siteName: string;
  siteTagline: string;
  primaryHsl: string;
  accentHsl: string;
  footerTagline: string;
  navLogoText: string;
}

const DEFAULTS: ThemeContent = {
  siteName: "AI Academy",
  siteTagline: "Learn Smarter. Grow Faster.",
  primaryHsl: "224 80% 55%",
  accentHsl: "258 85% 60%",
  footerTagline: "Empowering Pakistan's next generation of tech professionals.",
  navLogoText: "AI Academy",
};

const PRESET_THEMES = [
  { name: "Electric Blue (Default)", primary: "224 80% 55%", accent: "258 85% 60%", preview: ["#3b73e8", "#7c48e8"] },
  { name: "Emerald Green", primary: "158 75% 40%", accent: "170 80% 35%", preview: ["#1aab6d", "#0e9b87"] },
  { name: "Royal Purple", primary: "270 75% 55%", accent: "290 80% 50%", preview: ["#8b35d9", "#a828d9"] },
  { name: "Sunset Orange", primary: "25 90% 55%", accent: "15 85% 50%", preview: ["#f07d1a", "#e8431a"] },
  { name: "Rose Pink", primary: "340 80% 55%", accent: "320 85% 50%", preview: ["#e83577", "#d920b5"] },
  { name: "Teal Ocean", primary: "190 80% 45%", accent: "210 85% 50%", preview: ["#0d9fbf", "#1769d9"] },
];

export default function ThemeEditor() {
  const { token } = useAuth();
  const { toast } = useToast();
  const [content, setContent] = useState<ThemeContent>(DEFAULTS);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const headers = { "Content-Type": "application/json", Authorization: `Bearer ${token}` };

  useEffect(() => {
    fetch(`${BASE}/api/website/content/theme`, { headers })
      .then((r) => r.json())
      .then((d) => d && setContent({ ...DEFAULTS, ...d }))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const save = async () => {
    setSaving(true);
    try {
      const r = await fetch(`${BASE}/api/admin/website/content/theme`, {
        method: "PUT", headers, body: JSON.stringify(content),
      });
      if (!r.ok) throw new Error();
      toast({ title: "Theme saved!", description: "Reload the public website to see changes." });
    } catch {
      toast({ title: "Save failed", variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  const set = <K extends keyof ThemeContent>(k: K, v: ThemeContent[K]) =>
    setContent((p) => ({ ...p, [k]: v }));

  const applyPreset = (p: typeof PRESET_THEMES[0]) => {
    setContent((prev) => ({ ...prev, primaryHsl: p.primary, accentHsl: p.accent }));
  };

  if (loading) return <AppShell title="Theme Editor" subtitle=""><div className="p-6"><div className="h-64 shimmer rounded-xl" /></div></AppShell>;

  return (
    <AppShell title="Theme & Branding" subtitle="Customise the site's name, colours, and brand identity">
      <div className="p-6 space-y-6 fade-in-up">

        {/* Branding */}
        <Card>
          <CardHeader className="pb-3"><CardTitle className="text-sm flex items-center gap-2"><Palette className="w-4 h-4 text-primary" />Site Identity</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Site Name</label>
                <Input value={content.siteName} onChange={(e) => set("siteName", e.target.value)} placeholder="AI Academy" className="h-10" />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Nav Logo Text</label>
                <Input value={content.navLogoText} onChange={(e) => set("navLogoText", e.target.value)} placeholder="AI Academy" className="h-10" />
              </div>
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Tagline (under nav logo)</label>
              <Input value={content.siteTagline} onChange={(e) => set("siteTagline", e.target.value)} placeholder="Learn Smarter. Grow Faster." className="h-10" />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Footer Tagline</label>
              <Input value={content.footerTagline} onChange={(e) => set("footerTagline", e.target.value)} placeholder="Empowering Pakistan's next generation..." className="h-10" />
            </div>
          </CardContent>
        </Card>

        {/* Color presets */}
        <Card>
          <CardHeader className="pb-3"><CardTitle className="text-sm">Colour Presets</CardTitle></CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {PRESET_THEMES.map((p) => {
                const isActive = content.primaryHsl === p.primary && content.accentHsl === p.accent;
                return (
                  <button
                    key={p.name}
                    onClick={() => applyPreset(p)}
                    className={cn(
                      "relative p-4 rounded-xl border-2 transition-all text-left hover:scale-[1.02]",
                      isActive ? "border-primary bg-primary/10" : "border-white/10 bg-white/3 hover:border-white/20"
                    )}
                  >
                    {isActive && (
                      <div className="absolute top-2 right-2 w-5 h-5 rounded-full bg-primary flex items-center justify-center">
                        <Check className="w-3 h-3 text-white" />
                      </div>
                    )}
                    <div className="flex gap-2 mb-2">
                      <div className="w-8 h-8 rounded-lg" style={{ background: p.preview[0] }} />
                      <div className="w-8 h-8 rounded-lg" style={{ background: p.preview[1] }} />
                    </div>
                    <p className="text-xs font-semibold">{p.name}</p>
                  </button>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Custom HSL */}
        <Card>
          <CardHeader className="pb-3"><CardTitle className="text-sm">Custom Colours (HSL)</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Primary Colour (HSL)</label>
                <div className="flex gap-2 items-center">
                  <Input value={content.primaryHsl} onChange={(e) => set("primaryHsl", e.target.value)} placeholder="224 80% 55%" className="h-10 font-mono text-sm" />
                  <div className="w-10 h-10 rounded-lg flex-shrink-0 border border-white/10" style={{ background: `hsl(${content.primaryHsl})` }} />
                </div>
                <p className="text-[10px] text-muted-foreground">Format: H S% L% — e.g. "224 80% 55%"</p>
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Accent Colour (HSL)</label>
                <div className="flex gap-2 items-center">
                  <Input value={content.accentHsl} onChange={(e) => set("accentHsl", e.target.value)} placeholder="258 85% 60%" className="h-10 font-mono text-sm" />
                  <div className="w-10 h-10 rounded-lg flex-shrink-0 border border-white/10" style={{ background: `hsl(${content.accentHsl})` }} />
                </div>
              </div>
            </div>

            {/* Live preview */}
            <div className="mt-4 p-4 rounded-xl border border-white/10 bg-white/2">
              <p className="text-xs font-semibold text-muted-foreground mb-3">Live Preview</p>
              <div className="flex gap-3 flex-wrap">
                <div className="px-4 py-2 rounded-lg text-white text-sm font-medium" style={{ background: `hsl(${content.primaryHsl})` }}>
                  Primary Button
                </div>
                <div className="px-4 py-2 rounded-lg text-white text-sm font-medium" style={{ background: `hsl(${content.accentHsl})` }}>
                  Accent Button
                </div>
                <div className="px-4 py-2 rounded-lg text-sm font-medium border-2" style={{ borderColor: `hsl(${content.primaryHsl})`, color: `hsl(${content.primaryHsl})` }}>
                  Outline Button
                </div>
                <div className="text-sm font-bold" style={{ background: `linear-gradient(90deg, hsl(${content.primaryHsl}), hsl(${content.accentHsl}))`, WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
                  Gradient Heading Text
                </div>
              </div>
              <p className="text-xs text-muted-foreground mt-3">
                ⚠️ Note: Theme colour changes are saved to the CMS database. Applying them live to the site's CSS requires the site to read these values on load (Phase 2 feature).
              </p>
            </div>
          </CardContent>
        </Card>

        <div className="flex gap-3 pt-2">
          <Button onClick={save} disabled={saving}>
            <Save className="w-4 h-4 mr-2" />{saving ? "Saving…" : "Save Theme"}
          </Button>
          <Button variant="outline" onClick={() => setContent(DEFAULTS)}>
            <RefreshCw className="w-4 h-4 mr-2" />Reset to Defaults
          </Button>
        </div>
      </div>
    </AppShell>
  );
}
