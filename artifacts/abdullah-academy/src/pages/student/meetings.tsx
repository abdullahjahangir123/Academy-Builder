import { useEffect, useState } from "react";
import { Video, Calendar, Clock, ExternalLink, CheckCircle2 } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/contexts/AuthContext";
import { cn } from "@/lib/utils";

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
    await fetch(`${BASE}/api/attendance/join`, { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` }, body: JSON.stringify({ meetingId: m.id }) });
    window.open(m.meeting_url, "_blank");
  };

  const MeetingCard = ({ m, isPastCard }: { m: Meeting; isPastCard: boolean }) => (
    <Card className={cn("card-hover overflow-hidden", isPastCard && "opacity-75")}>
      {!isPastCard && <div className="h-0.5 bg-gradient-to-r from-primary to-accent" />}
      <CardContent className="p-5">
        <div className="flex items-start gap-4">
          <div className={cn("w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0", isPastCard ? "bg-muted" : "bg-primary/10")}>
            {isPastCard
              ? <CheckCircle2 className="w-6 h-6 text-muted-foreground" />
              : <Video className="w-6 h-6 text-primary" />}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <h3 className="font-semibold text-sm truncate">{m.title}</h3>
              <Badge variant={isPastCard ? "secondary" : "default"} className="text-xs shrink-0">
                {isPastCard ? "Completed" : "Upcoming"}
              </Badge>
            </div>
            {m.description && <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{m.description}</p>}
            <div className="flex items-center gap-3 mt-2 text-[11px] text-muted-foreground">
              <span className="flex items-center gap-1">
                <Calendar className="w-3 h-3" />
                {new Date(m.scheduled_at).toLocaleDateString("en", { weekday: "short", month: "short", day: "numeric" })}
              </span>
              <span className="flex items-center gap-1">
                <Clock className="w-3 h-3" />
                {new Date(m.scheduled_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
              </span>
              <span className="px-1.5 py-0.5 rounded bg-muted font-medium">{m.duration_minutes}m</span>
            </div>
          </div>
        </div>
        {!isPastCard && (
          <Button size="sm" className="mt-4 w-full gap-2" onClick={() => joinMeeting(m)}>
            <ExternalLink className="w-3.5 h-3.5" />Join Live Session
          </Button>
        )}
      </CardContent>
    </Card>
  );

  return (
    <AppShell title="Live Sessions" subtitle={`${upcoming.length} upcoming sessions`}>
      <div className="p-6 space-y-6 fade-in-up">
        {loading ? (
          <div className="space-y-3">{[1,2,3].map((i) => <div key={i} className="h-36 shimmer rounded-xl" />)}</div>
        ) : meetings.length === 0 ? (
          <div className="text-center py-20">
            <div className="w-14 h-14 rounded-2xl bg-muted/30 flex items-center justify-center mx-auto mb-3">
              <Video className="w-7 h-7 text-muted-foreground/40" />
            </div>
            <p className="font-semibold text-muted-foreground">No sessions scheduled</p>
            <p className="text-sm text-muted-foreground/60 mt-1">Your room admin will announce upcoming sessions.</p>
          </div>
        ) : (
          <>
            {upcoming.length > 0 && (
              <div className="space-y-3">
                <p className="text-[11px] font-bold text-muted-foreground uppercase tracking-widest">Upcoming</p>
                {upcoming.map((m) => <MeetingCard key={m.id} m={m} isPastCard={false} />)}
              </div>
            )}
            {past.length > 0 && (
              <div className="space-y-3">
                <p className="text-[11px] font-bold text-muted-foreground uppercase tracking-widest">Past Sessions</p>
                {past.map((m) => <MeetingCard key={m.id} m={m} isPastCard />)}
              </div>
            )}
          </>
        )}
      </div>
    </AppShell>
  );
}
