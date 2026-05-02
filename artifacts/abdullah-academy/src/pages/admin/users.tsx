import { useEffect, useState } from "react";
import { Search, Shield, UserCog, GraduationCap, UserX, UserCheck, Filter } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { cn } from "@/lib/utils";

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

interface User {
  id: number; name: string; email: string; role: string; status: string;
  points: number; referral_code: string; created_at: string; room_id?: number;
}

const roleConfig: Record<string, { icon: React.ElementType; color: string; label: string }> = {
  super_admin: { icon: Shield, color: "text-blue-400 bg-blue-400/10 border-blue-400/20", label: "Super Admin" },
  room_admin: { icon: UserCog, color: "text-violet-400 bg-violet-400/10 border-violet-400/20", label: "Room Admin" },
  student: { icon: GraduationCap, color: "text-emerald-400 bg-emerald-400/10 border-emerald-400/20", label: "Student" },
};

export default function AdminUsers() {
  const { token } = useAuth();
  const { toast } = useToast();
  const [users, setUsers] = useState<User[]>([]);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<string>("all");
  const [loading, setLoading] = useState(true);

  const fetchUsers = () => {
    fetch(`${BASE}/api/users`, { headers: { Authorization: `Bearer ${token}` } })
      .then((r) => r.json()).then((d) => setUsers(d.users || []))
      .catch(() => {}).finally(() => setLoading(false));
  };

  useEffect(() => { fetchUsers(); }, []);

  const filtered = users.filter((u) => {
    const q = search.toLowerCase();
    const matchSearch = u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q);
    const matchRole = roleFilter === "all" || u.role === roleFilter;
    return matchSearch && matchRole;
  });

  const toggleStatus = async (id: number, currentStatus: string) => {
    const newStatus = currentStatus === "active" ? "suspended" : "active";
    const res = await fetch(`${BASE}/api/users/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ status: newStatus }),
    });
    if (res.ok) { toast({ title: `User ${newStatus}` }); fetchUsers(); }
  };

  const roleCounts = { all: users.length, super_admin: users.filter((u) => u.role === "super_admin").length, room_admin: users.filter((u) => u.role === "room_admin").length, student: users.filter((u) => u.role === "student").length };

  return (
    <AppShell title="User Management" subtitle={`${users.length} total users`}>
      <div className="p-6 space-y-5 fade-in-up">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input className="pl-9 h-10" placeholder="Search by name or email…" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <div className="flex gap-1.5">
            {(["all", "student", "room_admin", "super_admin"] as const).map((r) => (
              <button
                key={r}
                onClick={() => setRoleFilter(r)}
                className={cn(
                  "px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all",
                  roleFilter === r ? "bg-primary/15 border-primary/30 text-primary" : "border-border text-muted-foreground hover:text-foreground hover:border-border/80"
                )}
              >
                {r === "all" ? `All (${roleCounts.all})` : r === "student" ? `Students (${roleCounts.student})` : r === "room_admin" ? `Admins (${roleCounts.room_admin})` : `Super (${roleCounts.super_admin})`}
              </button>
            ))}
          </div>
        </div>

        <Card>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border bg-muted/20">
                    <th className="text-left px-4 py-3 text-[11px] font-bold text-muted-foreground uppercase tracking-wider">User</th>
                    <th className="text-left px-4 py-3 text-[11px] font-bold text-muted-foreground uppercase tracking-wider">Role</th>
                    <th className="text-left px-4 py-3 text-[11px] font-bold text-muted-foreground uppercase tracking-wider">Points</th>
                    <th className="text-left px-4 py-3 text-[11px] font-bold text-muted-foreground uppercase tracking-wider">Referral</th>
                    <th className="text-left px-4 py-3 text-[11px] font-bold text-muted-foreground uppercase tracking-wider">Status</th>
                    <th className="text-left px-4 py-3 text-[11px] font-bold text-muted-foreground uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {loading
                    ? [...Array(5)].map((_, i) => (
                      <tr key={i} className="border-b border-border">
                        <td colSpan={6} className="px-4 py-3"><div className="h-8 shimmer rounded" /></td>
                      </tr>
                    ))
                    : filtered.map((u) => {
                      const rc = roleConfig[u.role] ?? roleConfig.student;
                      const RoleIcon = rc.icon;
                      return (
                        <tr key={u.id} className="border-b border-border/50 hover:bg-muted/15 transition-colors">
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-3">
                              <div className={cn("w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold uppercase", rc.color)}>
                                {u.name.slice(0, 2)}
                              </div>
                              <div>
                                <p className="text-sm font-semibold">{u.name}</p>
                                <p className="text-xs text-muted-foreground">{u.email}</p>
                              </div>
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            <span className={cn("inline-flex items-center gap-1.5 text-xs px-2 py-1 rounded-full border font-semibold", rc.color)}>
                              <RoleIcon className="w-3 h-3" />{rc.label}
                            </span>
                          </td>
                          <td className="px-4 py-3">
                            <span className="text-sm font-black text-primary">{u.points}</span>
                          </td>
                          <td className="px-4 py-3">
                            <span className="text-xs font-mono bg-muted/50 px-2 py-1 rounded border border-border">{u.referral_code}</span>
                          </td>
                          <td className="px-4 py-3">
                            <Badge
                              variant={u.status === "active" ? "default" : "destructive"}
                              className="text-xs font-semibold"
                            >
                              {u.status}
                            </Badge>
                          </td>
                          <td className="px-4 py-3">
                            <Button size="sm" variant="ghost" className="h-7 text-xs gap-1.5" onClick={() => toggleStatus(u.id, u.status)}>
                              {u.status === "active"
                                ? <><UserX className="w-3.5 h-3.5 text-destructive" />Suspend</>
                                : <><UserCheck className="w-3.5 h-3.5 text-emerald-400" />Activate</>}
                            </Button>
                          </td>
                        </tr>
                      );
                    })}
                </tbody>
              </table>
              {!loading && filtered.length === 0 && (
                <div className="py-12 text-center">
                  <p className="text-sm text-muted-foreground">No users match your search</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
