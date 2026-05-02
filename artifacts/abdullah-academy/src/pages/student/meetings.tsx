import { useEffect, useState } from "react";
import { Video, Calendar, Clock, ExternalLink, CheckCircle2 } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/contexts/AuthContext";

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

interface Meeting { id: number; title: string; description: string; scheduled_at: string; duration_minutes: number; meeting_url: string; provider: string; }

export default function StudentMeetings() {
  const { token } = useAuth();
  const [meetings, setMeetings] = useState<Meeting[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${BASE}/api/meetings`, { headers: { Authorization: `Bearer ${token}` } })
      .then((r) => r.json()).then((d) => setMeetings(d.meetings || []))
      .catch(() => {}).finally(() => setLoading(false));
  }, []);

  const isPast = (date: string) => new Date(date) < new Date();
  const upcoming = meetings.filter((m) => !isPast(m.scheduled_at)).sort((a, b) => new Date(a.scheduled_at).getTime() - new Date(b.scheduled_at).getTime());
  const past = meetings.filter((m) => isPast(m.scheduled_at)).sort((a, b) => new Date(b.scheduled_at).getTime() - new Date(a.scheduled_at).getTime());

  const joinMeeting = async (m: Meeting) => {
    await fetch(`${BASE}/api/attendance/join`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ meetingId: m.id }),
    });
    window.open(m.meeting_url, "_blank");
  };

  const MeetingCard = ({ m, past: isPastMeeting }: { m: Meeting; past: boolean }) => (
    <Card className={`${!isPastMeeting ? "hover:border-primary/40" : "opacity-75"} transition-colors`}>
      <CardContent className="p-5">
        <div className="flex items-start gap-4">
          <div className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 ${isPastMeeting ? "bg-muted" : "bg-primary/10"}`}>
            {isPastMeeting ? <CheckCircle2 className="w-6 h-6 text-muted-foreground" /> : <Video className="w-6 h-6 text-primary" />}
          </div>
          <div className="flex-1">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-semibold text-sm">{m.title}</h3>
              <Badge variant={isPastMeeting ? "secondary" : "default"} className="text-xs shrink-0">
                {isPastMeeting ? "Completed" : "Upcoming"}
              </Badge>
            </div>
            <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{m.description}</p>
            <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
              <span className="flex items-center gap-1"><Calendar className="w-3 h-3" />{new Date(m.scheduled_at).toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" })}</span>
              <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{new Date(m.scheduled_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</span>
              <span>{m.duration_minutes} min</span>
            </div>
          </div>
        </div>
        {!isPastMeeting && (
          <Button size="sm" className="mt-4 w-full" onClick={() => joinMeeting(m)}>
            <ExternalLink className="w-3.5 h-3.5 mr-1.5" />Join Live Session
          </Button>
        )}
      </CardContent>
    </Card>
  );

  return (
    <AppShell>
      <div className="p-6 space-y-6">
        <div>
          <h1 className="text-2xl font-bold">Live Sessions</h1>
          <p className="text-muted-foreground text-sm mt-1">{upcoming.length} upcoming sessions</p>
        </div>

        {loading ? (
          <div className="space-y-3">{[1, 2, 3].map((i) => <div key={i} className="h-36 bg-card rounded-xl animate-pulse" />)}</div>
        ) : meetings.length === 0 ? (
          <div className="text-center py-16">
            <Video className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
            <p className="text-muted-foreground">No meetings scheduled yet.</p>
            <p className="text-sm text-muted-foreground mt-1">Your room admin will announce upcoming sessions.</p>
          </div>
        ) : (
          <>
            {upcoming.length > 0 && (
              <div className="space-y-3">
                <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">Upcoming Sessions</h2>
                {upcoming.map((m) => <MeetingCard key={m.id} m={m} past={false} />)}
              </div>
            )}
            {past.length > 0 && (
              <div className="space-y-3">
                <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">Past Sessions</h2>
                {past.map((m) => <MeetingCard key={m.id} m={m} past={true} />)}
              </div>
            )}
          </>
        )}
      </div>
    </AppShell>
  );
}
