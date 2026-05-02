import { useEffect, useState } from "react";
import { BarChart2, CheckCircle, XCircle, Clock, Users } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useAuth } from "@/contexts/AuthContext";

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

interface AttendanceRecord {
  id: number;
  student_name: string;
  meeting_title: string;
  meeting_date: string;
  status: string;
  join_time?: string;
  leave_time?: string;
  duration_attended?: number;
}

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
    ]).then(([a, m]) => {
      setRecords(a.records || []);
      setMeetings(m.meetings || []);
    }).catch(() => {}).finally(() => setLoading(false));
  }, [token]);

  const filtered = selectedMeeting === "all" ? records : records.filter((r) => r.meeting_title === meetings.find((m) => String(m.id) === selectedMeeting)?.title);
  const presentCount = filtered.filter((r) => r.status === "present").length;
  const rate = filtered.length > 0 ? Math.round((presentCount / filtered.length) * 100) : 0;

  return (
    <AppShell>
      <div className="p-6 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Attendance Tracking</h1>
            <p className="text-muted-foreground text-sm mt-1">Smart attendance for all sessions</p>
          </div>
          <Select value={selectedMeeting} onValueChange={setSelectedMeeting}>
            <SelectTrigger className="w-48">
              <SelectValue placeholder="Filter by meeting" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Meetings</SelectItem>
              {meetings.map((m) => (
                <SelectItem key={m.id} value={String(m.id)}>{m.title}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="grid grid-cols-3 gap-4">
          <Card>
            <CardContent className="p-5 flex items-center gap-4">
              <div className="w-11 h-11 rounded-xl bg-chart-3/10 flex items-center justify-center"><CheckCircle className="w-5 h-5 text-chart-3" /></div>
              <div><p className="text-sm text-muted-foreground">Present</p><p className="text-2xl font-bold text-chart-3">{presentCount}</p></div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-5 flex items-center gap-4">
              <div className="w-11 h-11 rounded-xl bg-destructive/10 flex items-center justify-center"><XCircle className="w-5 h-5 text-destructive" /></div>
              <div><p className="text-sm text-muted-foreground">Absent</p><p className="text-2xl font-bold text-destructive">{filtered.length - presentCount}</p></div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-5 flex items-center gap-4">
              <div className="w-11 h-11 rounded-xl bg-primary/10 flex items-center justify-center"><BarChart2 className="w-5 h-5 text-primary" /></div>
              <div><p className="text-sm text-muted-foreground">Rate</p><p className="text-2xl font-bold text-primary">{rate}%</p></div>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardContent className="p-0">
            {loading ? (
              <div className="p-4 space-y-3">{[1,2,3,4].map((i) => <div key={i} className="h-12 bg-muted/30 rounded animate-pulse" />)}</div>
            ) : filtered.length === 0 ? (
              <div className="text-center py-16">
                <Users className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
                <p className="text-muted-foreground text-sm">No attendance records found.</p>
                <p className="text-xs text-muted-foreground mt-1">Attendance is auto-tracked when students join meetings.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-border">
                      <th className="text-left p-4 text-sm font-medium text-muted-foreground">Student</th>
                      <th className="text-left p-4 text-sm font-medium text-muted-foreground">Meeting</th>
                      <th className="text-left p-4 text-sm font-medium text-muted-foreground">Date</th>
                      <th className="text-left p-4 text-sm font-medium text-muted-foreground">Duration</th>
                      <th className="text-left p-4 text-sm font-medium text-muted-foreground">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((r) => (
                      <tr key={r.id} className="border-b border-border hover:bg-muted/20 transition-colors">
                        <td className="p-4">
                          <div className="flex items-center gap-2">
                            <div className="w-7 h-7 rounded-full bg-accent/20 flex items-center justify-center text-xs font-bold text-accent uppercase">{r.student_name?.slice(0, 2)}</div>
                            <span className="text-sm font-medium">{r.student_name}</span>
                          </div>
                        </td>
                        <td className="p-4 text-sm text-muted-foreground">{r.meeting_title}</td>
                        <td className="p-4 text-sm text-muted-foreground">{new Date(r.meeting_date).toLocaleDateString()}</td>
                        <td className="p-4 text-sm text-muted-foreground">
                          {r.duration_attended ? `${r.duration_attended} min` : "—"}
                        </td>
                        <td className="p-4">
                          <Badge variant={r.status === "present" ? "default" : "destructive"} className="text-xs">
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
