import { useEffect, useState } from "react";
import { Plus, Video, Calendar, Clock, ExternalLink } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { cn } from "@/lib/utils";

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");
interface Meeting { id: number; title: string; description: string; scheduled_at: string; duration_minutes: number; meeting_url: string; provider: string; status: string; }

export default function RoomAdminMeetings() {
  const { token } = useAuth();
  const { toast } = useToast();
  const [meetings, setMeetings] = useState<Meeting[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ title: "", description: "", scheduled_at: "", duration_minutes: 60, meeting_url: "", provider: "jitsi" });

  const fetchMeetings = () => {
    fetch(`${BASE}/api/meetings`, { headers: { Authorization: `Bearer ${token}` } })
      .then((r) => r.json()).then((d) => setMeetings(d.meetings || []))
      .catch(() => {}).finally(() => setLoading(false));
  };

  useEffect(() => { fetchMeetings(); }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const jitsiRoom = `aa-${form.title.toLowerCase().replace(/[^a-z0-9]/g, "-")}-${Date.now()}`;
    const payload = { ...form, meeting_url: form.meeting_url || `https://meet.jit.si/${jitsiRoom}`, scheduled_at: new Date(form.scheduled_at).toISOString() };
    const res = await fetch(`${BASE}/api/meetings`, { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` }, body: JSON.stringify(payload) });
    if (res.ok) { toast({ title: "Meeting scheduled!" }); setOpen(false); fetchMeetings(); }
    else { const d = await res.json(); toast({ title: "Error", description: d.error, variant: "destructive" }); }
  };

  const isPast = (date: string) => new Date(date) < new Date();
  const upcoming = [...meetings].filter((m) => !isPast(m.scheduled_at)).sort((a, b) => new Date(a.scheduled_at).getTime() - new Date(b.scheduled_at).getTime());
  const past = [...meetings].filter((m) => isPast(m.scheduled_at)).sort((a, b) => new Date(b.scheduled_at).getTime() - new Date(a.scheduled_at).getTime());

  const MeetingCard = ({ m }: { m: Meeting }) => {
    const p = isPast(m.scheduled_at);
    return (
      <Card className={cn("card-hover overflow-hidden", p && "opacity-70")}>
        {!p && <div className="h-0.5 bg-gradient-to-r from-primary to-accent" />}
        <CardContent className="p-4">
          <div className="flex items-start gap-4">
            <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0", p ? "bg-muted" : "bg-primary/10")}>
              <Video className={cn("w-5 h-5", p ? "text-muted-foreground" : "text-primary")} />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <h3 className="font-semibold text-sm truncate">{m.title}</h3>
                <Badge variant={p ? "secondary" : "default"} className="text-xs shrink-0">{p ? "Completed" : "Upcoming"}</Badge>
              </div>
              {m.description && <p className="text-xs text-muted-foreground mt-1 line-clamp-1">{m.description}</p>}
              <div className="flex items-center gap-3 mt-2 text-[11px] text-muted-foreground">
                <span className="flex items-center gap-1"><Calendar className="w-3 h-3" />{new Date(m.scheduled_at).toLocaleDateString("en", { month: "short", day: "numeric", year: "numeric" })}</span>
                <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{new Date(m.scheduled_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</span>
                <span className="px-1.5 py-0.5 rounded bg-muted font-medium">{m.duration_minutes}m</span>
              </div>
            </div>
          </div>
          {!p && (
            <Button size="sm" className="mt-3 w-full gap-2" variant="outline" onClick={() => window.open(m.meeting_url, "_blank")}>
              <ExternalLink className="w-3.5 h-3.5" />Join Jitsi Meeting
            </Button>
          )}
        </CardContent>
      </Card>
    );
  };

  return (
    <AppShell title="Live Meetings" subtitle={`${upcoming.length} upcoming sessions`}
      actions={
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button size="sm" className="gap-2"><Plus className="w-4 h-4" />Schedule</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>Schedule Live Meeting</DialogTitle></DialogHeader>
            <form onSubmit={handleCreate} className="space-y-4 mt-2">
              <div className="space-y-1.5"><Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Title</Label><Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required className="h-10" placeholder="e.g. Weekly Live Session" /></div>
              <div className="space-y-1.5"><Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Description</Label><Textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={2} /></div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5"><Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Date & Time</Label><Input type="datetime-local" value={form.scheduled_at} onChange={(e) => setForm({ ...form, scheduled_at: e.target.value })} required className="h-10" /></div>
                <div className="space-y-1.5"><Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Duration (min)</Label><Input type="number" min={15} value={form.duration_minutes} onChange={(e) => setForm({ ...form, duration_minutes: +e.target.value })} className="h-10" /></div>
              </div>
              <div className="space-y-1.5"><Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Custom Jitsi URL <span className="text-muted-foreground/50 normal-case font-normal">(optional)</span></Label><Input value={form.meeting_url} onChange={(e) => setForm({ ...form, meeting_url: e.target.value })} placeholder="Auto-generated if blank" className="h-10" /></div>
              <Button type="submit" className="w-full">Schedule Meeting</Button>
            </form>
          </DialogContent>
        </Dialog>
      }
    >
      <div className="p-6 space-y-6 fade-in-up">
        {loading ? (
          <div className="space-y-3">{[1,2,3].map((i) => <div key={i} className="h-32 shimmer rounded-xl" />)}</div>
        ) : meetings.length === 0 ? (
          <div className="text-center py-20">
            <div className="w-14 h-14 rounded-2xl bg-muted/30 flex items-center justify-center mx-auto mb-3">
              <Video className="w-7 h-7 text-muted-foreground/40" />
            </div>
            <p className="font-semibold text-muted-foreground">No meetings yet</p>
            <p className="text-sm text-muted-foreground/60 mt-1">Schedule your first live session</p>
          </div>
        ) : (
          <>
            {upcoming.length > 0 && (
              <div className="space-y-3">
                <p className="text-[11px] font-bold text-muted-foreground uppercase tracking-widest">Upcoming</p>
                {upcoming.map((m) => <MeetingCard key={m.id} m={m} />)}
              </div>
            )}
            {past.length > 0 && (
              <div className="space-y-3">
                <p className="text-[11px] font-bold text-muted-foreground uppercase tracking-widest">Past Sessions</p>
                {past.map((m) => <MeetingCard key={m.id} m={m} />)}
              </div>
            )}
          </>
        )}
      </div>
    </AppShell>
  );
}
