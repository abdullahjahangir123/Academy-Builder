import { useEffect, useState } from "react";
import { Search, Shield, UserCog, GraduationCap, UserX, UserCheck } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

interface User {
  id: number;
  name: string;
  email: string;
  role: string;
  status: string;
  points: number;
  referral_code: string;
  created_at: string;
  room_id?: number;
}

const roleIcon = (role: string) => {
  if (role === "super_admin") return <Shield className="w-3.5 h-3.5" />;
  if (role === "room_admin") return <UserCog className="w-3.5 h-3.5" />;
  return <GraduationCap className="w-3.5 h-3.5" />;
};

const roleColor = (role: string) => {
  if (role === "super_admin") return "border-primary/40 text-primary bg-primary/10";
  if (role === "room_admin") return "border-accent/40 text-accent bg-accent/10";
  return "border-chart-3/40 text-chart-3 bg-chart-3/10";
};

export default function AdminUsers() {
  const { token } = useAuth();
  const { toast } = useToast();
  const [users, setUsers] = useState<User[]>([]);
  const [filtered, setFiltered] = useState<User[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  const fetchUsers = () => {
    fetch(`${BASE}/api/users`, { headers: { Authorization: `Bearer ${token}` } })
      .then((r) => r.json())
      .then((d) => { setUsers(d.users || []); setFiltered(d.users || []); })
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchUsers(); }, []);

  useEffect(() => {
    const q = search.toLowerCase();
    setFiltered(users.filter((u) => u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q) || u.role.includes(q)));
  }, [search, users]);

  const toggleStatus = async (id: number, currentStatus: string) => {
    const newStatus = currentStatus === "active" ? "suspended" : "active";
    const res = await fetch(`${BASE}/api/users/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ status: newStatus }),
    });
    if (res.ok) {
      toast({ title: `User ${newStatus}` });
      fetchUsers();
    }
  };

  return (
    <AppShell>
      <div className="p-6 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">User Management</h1>
            <p className="text-muted-foreground text-sm mt-1">{users.length} total users</p>
          </div>
        </div>

        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            className="pl-9"
            placeholder="Search by name, email, or role…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <Card>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left p-4 text-sm font-medium text-muted-foreground">User</th>
                    <th className="text-left p-4 text-sm font-medium text-muted-foreground">Role</th>
                    <th className="text-left p-4 text-sm font-medium text-muted-foreground">Points</th>
                    <th className="text-left p-4 text-sm font-medium text-muted-foreground">Referral</th>
                    <th className="text-left p-4 text-sm font-medium text-muted-foreground">Status</th>
                    <th className="text-left p-4 text-sm font-medium text-muted-foreground">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    [...Array(5)].map((_, i) => (
                      <tr key={i} className="border-b border-border">
                        <td colSpan={6} className="p-4"><div className="h-6 bg-muted/30 rounded animate-pulse" /></td>
                      </tr>
                    ))
                  ) : filtered.map((user) => (
                    <tr key={user.id} className="border-b border-border hover:bg-muted/20 transition-colors">
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-accent/20 flex items-center justify-center text-xs font-bold text-accent uppercase">
                            {user.name.slice(0, 2)}
                          </div>
                          <div>
                            <p className="text-sm font-medium">{user.name}</p>
                            <p className="text-xs text-muted-foreground">{user.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="p-4">
                        <span className={`inline-flex items-center gap-1.5 text-xs px-2 py-1 rounded-full border font-medium ${roleColor(user.role)}`}>
                          {roleIcon(user.role)}
                          {user.role.replace("_", " ")}
                        </span>
                      </td>
                      <td className="p-4 text-sm font-bold text-primary">{user.points}</td>
                      <td className="p-4 text-xs font-mono text-muted-foreground">{user.referral_code}</td>
                      <td className="p-4">
                        <Badge variant={user.status === "active" ? "default" : "destructive"} className="text-xs">
                          {user.status}
                        </Badge>
                      </td>
                      <td className="p-4">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => toggleStatus(user.id, user.status)}
                          className="h-7 text-xs"
                        >
                          {user.status === "active" ? <UserX className="w-3.5 h-3.5 mr-1 text-destructive" /> : <UserCheck className="w-3.5 h-3.5 mr-1 text-chart-3" />}
                          {user.status === "active" ? "Suspend" : "Activate"}
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
