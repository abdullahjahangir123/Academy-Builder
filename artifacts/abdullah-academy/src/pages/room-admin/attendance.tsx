import { useEffect, useState } from "react";
import { BarChart2, CheckCircle, XCircle, Users, Filter } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useAuth } from "@/contexts/AuthContext";
import { cn } from "@/lib/utils";

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");
interface AttendanceRecord { id: number; student_name: string; meeting_title: string; meeting_date: string; status: string; join_time?: string; leave_time?: string; duration_attended?: number; }
interface Meeting { id: number; title: string; scheduled_at: string; }

export default function RoomAdminAttendance() {
  const { token } = useAuth();
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [meetings, setMeetings] = useState<Meeting[]>([]);
  const [selectedMeeting, setSelectedMeeting] = useState<string>("all");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch(`${BASE}/api/attendance`, { headers: { Authorization: `Bearer ${token}` } }).then((r) => r.json()),
      fetch(`${BASE}/api/meetings`, { headers: { Authorization: `Bearer ${token}` } }).then((r) => r.json()),
    ]).then(([a, m]) => { setRecords(a.records || []); setMeetings(m.meetings || []); })
      .catch(() => {}).finally(() => setLoading(false));
  }, [token]);

  const filtered = selectedMeeting === "all" ? records
    : records.filter((r) => r.meeting_title === meetings.find((m) => String(m.id) === selectedMeeting)?.title);

  const presentCount = filtered.filter((r) => r.status === "present").length;
  const absentCount = filtered.length - presentCount;
  const rate = filtered.length > 0 ? Math.round((presentCount / filtered.length) * 100) : 0;

  return (
    <AppShell title="Attendance Tracking" subtitle="Smart attendance for all sessions"
      actions={
        <Select value={selectedMeeting} onValueChange={setSelectedMeeting}>
          <SelectTrigger className="w-44 h-9 text-xs">
            <Filter className="w-3 h-3 mr-2" />
            <SelectValue placeholder="All Meetings" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Meetings</SelectItem>
            {meetings.map((m) => <SelectItem key={m.id} value={String(m.id)} className="text-xs">{m.title}</SelectItem>)}
          </SelectContent>
        </Select>
      }
    >
      <div className="p-6 space-y-5 fade-in-up">
        {/* Stats */}
        <div className="grid grid-cols-3 gap-4">
          <Card className="card-hover">
            <CardContent className="p-5 flex items-center gap-4">
              <div className="w-10 h-10 rounded-xl bg-emerald-400/10 flex items-center justify-center">
                <CheckCircle className="w-5 h-5 text-emerald-400" />
              </div>
              <div>
                <p className="text-2xl font-black text-emerald-400">{presentCount}</p>
                <p className="text-xs text-muted-foreground">Present</p>
              </div>
            </CardContent>
          </Card>
          <Card className="card-hover">
            <CardContent className="p-5 flex items-center gap-4">
              <div className="w-10 h-10 rounded-xl bg-destructive/10 flex items-center justify-center">
                <XCircle className="w-5 h-5 text-destructive" />
              </div>
              <div>
                <p className="text-2xl font-black text-destructive">{absentCount}</p>
                <p className="text-xs text-muted-foreground">Absent</p>
              </div>
            </CardContent>
          </Card>
          <Card className="card-hover">
            <CardContent className="p-5 flex items-center gap-4">
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                <BarChart2 className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-black text-primary">{rate}%</p>
                <p className="text-xs text-muted-foreground">Rate</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Rate bar */}
        {filtered.length > 0 && (
          <div className="p-4 rounded-xl border border-border bg-card">
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Overall Attendance Rate</p>
              <span className="text-sm font-black text-primary">{rate}%</span>
            </div>
            <div className="w-full h-2 bg-muted rounded-full overflow-hidden">
              <div className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-primary transition-all duration-1000" style={{ width: `${rate}%` }} />
            </div>
          </div>
        )}

        {/* Table */}
        <Card>
          <CardContent className="p-0">
            {loading ? (
              <div className="p-4 space-y-3">{[1,2,3,4].map((i) => <div key={i} className="h-12 shimmer rounded" />)}</div>
            ) : filtered.length === 0 ? (
              <div className="text-center py-16">
                <Users className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" />
                <p className="text-sm font-semibold text-muted-foreground">No attendance records yet</p>
                <p className="text-xs text-muted-foreground/60 mt-1">Attendance is auto-tracked when students join meetings</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-border bg-muted/20">
                      <th className="text-left px-4 py-3 text-[11px] font-bold text-muted-foreground uppercase tracking-wider">Student</th>
                      <th className="text-left px-4 py-3 text-[11px] font-bold text-muted-foreground uppercase tracking-wider">Meeting</th>
                      <th className="text-left px-4 py-3 text-[11px] font-bold text-muted-foreground uppercase tracking-wider">Date</th>
                      <th className="text-left px-4 py-3 text-[11px] font-bold text-muted-foreground uppercase tracking-wider">Duration</th>
                      <th className="text-left px-4 py-3 text-[11px] font-bold text-muted-foreground uppercase tracking-wider">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((r) => (
                      <tr key={r.id} className="border-b border-border/50 hover:bg-muted/15 transition-colors">
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2.5">
                            <div className="w-7 h-7 rounded-full bg-gradient-to-br from-accent/30 to-accent/10 flex items-center justify-center text-[10px] font-bold text-accent uppercase">
                              {r.student_name?.slice(0, 2)}
                            </div>
                            <span className="text-sm font-medium">{r.student_name}</span>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-sm text-muted-foreground max-w-[140px] truncate">{r.meeting_title}</td>
                        <td className="px-4 py-3 text-sm text-muted-foreground">{new Date(r.meeting_date).toLocaleDateString("en", { month: "short", day: "numeric" })}</td>
                        <td className="px-4 py-3 text-sm text-muted-foreground">{r.duration_attended ? `${r.duration_attended} min` : "—"}</td>
                        <td className="px-4 py-3">
                          <Badge
                            variant={r.status === "present" ? "default" : "destructive"}
                            className={cn("text-xs font-semibold", r.status === "present" ? "bg-emerald-400/10 text-emerald-400 border-emerald-400/20" : "")}
                          >
                            {r.status}
                          </Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
