import { useEffect, useState } from "react";
import { Plus, Video, Calendar, Clock, ExternalLink, Users } from "lucide-react";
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

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

interface Meeting { id: number; title: string; description: string; scheduled_at: string; duration_minutes: number; meeting_url: string; provider: string; status: string; attendance_count?: number; }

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
    const payload = {
      ...form,
      meeting_url: form.meeting_url || `https://meet.jit.si/${jitsiRoom}`,
      scheduled_at: new Date(form.scheduled_at).toISOString(),
    };
    const res = await fetch(`${BASE}/api/meetings`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify(payload),
    });
    if (res.ok) { toast({ title: "Meeting scheduled!" }); setOpen(false); fetchMeetings(); }
    else { const d = await res.json(); toast({ title: "Error", description: d.error, variant: "destructive" }); }
  };

  const isPast = (date: string) => new Date(date) < new Date();
  const sortedMeetings = [...meetings].sort((a, b) => new Date(a.scheduled_at).getTime() - new Date(b.scheduled_at).getTime());
  const upcoming = sortedMeetings.filter((m) => !isPast(m.scheduled_at));
  const past = sortedMeetings.filter((m) => isPast(m.scheduled_at));

  const MeetingCard = ({ m }: { m: Meeting }) => (
    <Card className={`${!isPast(m.scheduled_at) ? "hover:border-primary/40" : "opacity-70"} transition-colors`}>
      <CardContent className="p-4">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${isPast(m.scheduled_at) ? "bg-muted" : "bg-primary/10"}`}>
              <Video className={`w-5 h-5 ${isPast(m.scheduled_at) ? "text-muted-foreground" : "text-primary"}`} />
            </div>
            <div>
              <h3 className="font-semibold text-sm">{m.title}</h3>
              <p className="text-xs text-muted-foreground line-clamp-1">{m.description}</p>
            </div>
          </div>
          <Badge variant={isPast(m.scheduled_at) ? "secondary" : "default"} className="text-xs shrink-0">
            {isPast(m.scheduled_at) ? "Completed" : "Upcoming"}
          </Badge>
        </div>
        <div className="flex items-center gap-4 mt-3 text-xs text-muted-foreground">
          <span className="flex items-center gap-1"><Calendar className="w-3 h-3" />{new Date(m.scheduled_at).toLocaleDateString()}</span>
          <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{new Date(m.scheduled_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</span>
          <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{m.duration_minutes} min</span>
        </div>
        {!isPast(m.scheduled_at) && (
          <Button size="sm" className="mt-3 w-full" variant="outline" onClick={() => window.open(m.meeting_url, "_blank")}>
            <ExternalLink className="w-3.5 h-3.5 mr-1.5" />Join with Jitsi Meet
          </Button>
        )}
      </CardContent>
    </Card>
  );

  return (
    <AppShell>
      <div className="p-6 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Live Meetings</h1>
            <p className="text-muted-foreground text-sm mt-1">{upcoming.length} upcoming sessions</p>
          </div>
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild><Button><Plus className="w-4 h-4 mr-2" />Schedule Meeting</Button></DialogTrigger>
            <DialogContent>
              <DialogHeader><DialogTitle>Schedule Live Meeting</DialogTitle></DialogHeader>
              <form onSubmit={handleCreate} className="space-y-4 mt-2">
                <div className="space-y-2"><Label>Title</Label><Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required placeholder="e.g. Weekly Live Session" /></div>
                <div className="space-y-2"><Label>Description</Label><Textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={2} /></div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-2"><Label>Date & Time</Label><Input type="datetime-local" value={form.scheduled_at} onChange={(e) => setForm({ ...form, scheduled_at: e.target.value })} required /></div>
                  <div className="space-y-2"><Label>Duration (min)</Label><Input type="number" min={15} value={form.duration_minutes} onChange={(e) => setForm({ ...form, duration_minutes: +e.target.value })} /></div>
                </div>
                <div className="space-y-2"><Label>Jitsi Room URL (optional)</Label><Input value={form.meeting_url} onChange={(e) => setForm({ ...form, meeting_url: e.target.value })} placeholder="Auto-generated if left blank" /></div>
                <Button type="submit" className="w-full">Schedule Meeting</Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {loading ? <div className="space-y-3">{[1, 2].map((i) => <div key={i} className="h-32 bg-card rounded-xl animate-pulse" />)}</div> : (
          <>
            {upcoming.length > 0 && (
              <div className="space-y-3">
                <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">Upcoming</h2>
                {upcoming.map((m) => <MeetingCard key={m.id} m={m} />)}
              </div>
            )}
            {past.length > 0 && (
              <div className="space-y-3">
                <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">Past Sessions</h2>
                {past.map((m) => <MeetingCard key={m.id} m={m} />)}
              </div>
            )}
            {meetings.length === 0 && (
              <div className="text-center py-16">
                <Video className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
                <p className="text-muted-foreground">No meetings yet. Schedule your first session!</p>
              </div>
            )}
          </>
        )}
      </div>
    </AppShell>
  );
}
