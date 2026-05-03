import { useEffect, useState } from "react";
import { Shield, LogIn, LogOut, Camera, UserPlus, Filter, Download, RefreshCw, Clock, Globe, Cpu } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/contexts/AuthContext";
import { cn } from "@/lib/utils";

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

interface AuditEntry {
  id: number;
  userId: number;
  userName: string;
  userEmail: string;
  userRole: string;
  action: string;
  ipAddress: string | null;
  userAgent: string | null;
  metadata: Record<string, unknown> | null;
  createdAt: string;
}

const actionConfig: Record<string, { label: string; icon: React.ElementType; color: string; bg: string }> = {
  LOGIN: { label: "Login", icon: LogIn, color: "text-emerald-400", bg: "bg-emerald-400/10" },
  LOGOUT: { label: "Logout", icon: LogOut, color: "text-slate-400", bg: "bg-slate-400/10" },
  REGISTER: { label: "Registered", icon: UserPlus, color: "text-blue-400", bg: "bg-blue-400/10" },
  FACE_REGISTERED: { label: "Face Registered", icon: Camera, color: "text-violet-400", bg: "bg-violet-400/10" },
  FACE_ATTENDANCE: { label: "Face Attendance", icon: Camera, color: "text-amber-400", bg: "bg-amber-400/10" },
};

const roleColors: Record<string, string> = {
  super_admin: "border-blue-400/30 text-blue-400",
  room_admin: "border-violet-400/30 text-violet-400",
  student: "border-emerald-400/30 text-emerald-400",
};

function timeAgo(date: string) {
  const diff = Date.now() - new Date(date).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return new Date(date).toLocaleDateString("en", { month: "short", day: "numeric" });
}

function parseUA(ua: string | null) {
  if (!ua) return "Unknown";
  if (ua.includes("Chrome")) return "Chrome";
  if (ua.includes("Firefox")) return "Firefox";
  if (ua.includes("Safari")) return "Safari";
  if (ua.includes("Edge")) return "Edge";
  return ua.slice(0, 30);
}

export default function AdminAuditLogs() {
  const { token } = useAuth();
  const [logs, setLogs] = useState<AuditEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [actionFilter, setActionFilter] = useState("ALL");
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    setLoading(true);
    fetch(`${BASE}/api/admin/audit-logs?limit=200`, { headers: { Authorization: `Bearer ${token}` } })
      .then(r => r.json())
      .then(data => { setLogs(Array.isArray(data) ? data : []); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [token, refreshKey]);

  const actions = ["ALL", "LOGIN", "LOGOUT", "REGISTER", "FACE_REGISTERED", "FACE_ATTENDANCE"];

  const filtered = logs.filter(l => {
    const matchSearch = !search || l.userName.toLowerCase().includes(search.toLowerCase())
      || l.userEmail.toLowerCase().includes(search.toLowerCase())
      || l.ipAddress?.includes(search);
    const matchAction = actionFilter === "ALL" || l.action === actionFilter;
    return matchSearch && matchAction;
  });

  function exportCsv() {
    const rows = [["ID", "User", "Email", "Role", "Action", "IP", "Browser", "Time"].join(",")];
    filtered.forEach(l => {
      rows.push([l.id, `"${l.userName}"`, l.userEmail, l.userRole, l.action, l.ipAddress ?? "", parseUA(l.userAgent), new Date(l.createdAt).toISOString()].join(","));
    });
    const blob = new Blob([rows.join("\n")], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = "audit-logs.csv"; a.click();
  }

  const loginCount = logs.filter(l => l.action === "LOGIN").length;
  const uniqueUsers = new Set(logs.filter(l => l.action === "LOGIN").map(l => l.userId)).size;
  const faceCount = logs.filter(l => l.action === "FACE_ATTENDANCE").length;

  return (
    <AppShell
      title="Audit Logs"
      subtitle="Login, logout, and security events"
      actions={
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => setRefreshKey(k => k + 1)}>
            <RefreshCw className="w-3.5 h-3.5 mr-1.5" />Refresh
          </Button>
          <Button variant="outline" size="sm" onClick={exportCsv}>
            <Download className="w-3.5 h-3.5 mr-1.5" />Export CSV
          </Button>
        </div>
      }
    >
      <div className="p-6 space-y-6 fade-in-up">
        {/* Stats */}
        <div className="grid grid-cols-3 gap-4">
          <Card className="card-hover">
            <CardContent className="p-4 flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-emerald-400/10 flex items-center justify-center flex-shrink-0">
                <LogIn className="w-4 h-4 text-emerald-400" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Total Logins</p>
                <p className="text-2xl font-black text-emerald-400">{loading ? "—" : loginCount}</p>
              </div>
            </CardContent>
          </Card>
          <Card className="card-hover">
            <CardContent className="p-4 flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-blue-400/10 flex items-center justify-center flex-shrink-0">
                <Shield className="w-4 h-4 text-blue-400" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Unique Users</p>
                <p className="text-2xl font-black text-blue-400">{loading ? "—" : uniqueUsers}</p>
              </div>
            </CardContent>
          </Card>
          <Card className="card-hover">
            <CardContent className="p-4 flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-violet-400/10 flex items-center justify-center flex-shrink-0">
                <Camera className="w-4 h-4 text-violet-400" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Face Check-ins</p>
                <p className="text-2xl font-black text-violet-400">{loading ? "—" : faceCount}</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Filters */}
        <Card>
          <CardContent className="p-4 flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2 flex-shrink-0">
              <Filter className="w-4 h-4 text-muted-foreground" />
              <span className="text-sm text-muted-foreground font-medium">Filter:</span>
            </div>
            <Input
              placeholder="Search user, email, IP…"
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="h-8 text-sm w-52"
            />
            <div className="flex gap-1.5 flex-wrap">
              {actions.map(a => (
                <button
                  key={a}
                  onClick={() => setActionFilter(a)}
                  className={cn(
                    "px-2.5 py-1 rounded-lg text-xs font-semibold border transition-all",
                    actionFilter === a
                      ? "bg-primary/20 border-primary/50 text-primary"
                      : "border-border text-muted-foreground hover:bg-muted/50"
                  )}
                >
                  {a === "ALL" ? "All Events" : actionConfig[a]?.label ?? a}
                </button>
              ))}
            </div>
            <span className="ml-auto text-xs text-muted-foreground">{filtered.length} events</span>
          </CardContent>
        </Card>

        {/* Log table */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <Shield className="w-4 h-4 text-primary" />Security Event Log
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {loading ? (
              <div className="p-6 space-y-2">
                {[...Array(8)].map((_, i) => <div key={i} className="h-16 shimmer rounded-lg" />)}
              </div>
            ) : filtered.length === 0 ? (
              <div className="p-12 text-center">
                <Shield className="w-10 h-10 text-muted-foreground/30 mx-auto mb-3" />
                <p className="text-muted-foreground text-sm">No events found</p>
              </div>
            ) : (
              <div className="divide-y divide-border">
                {filtered.map(log => {
                  const cfg = actionConfig[log.action] ?? { label: log.action, icon: Shield, color: "text-muted-foreground", bg: "bg-muted/20" };
                  const Icon = cfg.icon;
                  return (
                    <div key={log.id} className="flex items-center gap-4 px-5 py-3.5 hover:bg-muted/10 transition-colors">
                      {/* Action icon */}
                      <div className={cn("w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0", cfg.bg)}>
                        <Icon className={cn("w-4 h-4", cfg.color)} />
                      </div>

                      {/* User */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-sm font-semibold">{log.userName}</span>
                          <Badge variant="outline" className={cn("text-[10px] py-0", roleColors[log.userRole] ?? "text-muted-foreground border-border")}>
                            {log.userRole.replace("_", " ")}
                          </Badge>
                          <span className={cn("text-xs font-semibold", cfg.color)}>{cfg.label}</span>
                        </div>
                        <p className="text-xs text-muted-foreground truncate">{log.userEmail}</p>
                      </div>

                      {/* IP */}
                      <div className="hidden lg:flex items-center gap-1.5 text-xs text-muted-foreground flex-shrink-0 w-32">
                        <Globe className="w-3 h-3" />
                        <span className="font-mono truncate">{log.ipAddress ?? "—"}</span>
                      </div>

                      {/* Browser */}
                      <div className="hidden xl:flex items-center gap-1.5 text-xs text-muted-foreground flex-shrink-0 w-24">
                        <Cpu className="w-3 h-3" />
                        <span className="truncate">{parseUA(log.userAgent)}</span>
                      </div>

                      {/* Time */}
                      <div className="flex items-center gap-1.5 text-xs text-muted-foreground flex-shrink-0">
                        <Clock className="w-3 h-3" />
                        <span title={new Date(log.createdAt).toLocaleString()}>{timeAgo(log.createdAt)}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
