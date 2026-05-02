import { useEffect, useState } from "react";
import { Plus, Users, BookOpen, Building2, Layers, Search } from "lucide-react";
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

interface Room {
  id: number; name: string; description: string; subject: string;
  admin_id: number | null; admin_name?: string; status: string;
  student_count?: number; course_count?: number; created_at: string;
}

const subjectColors: Record<string, string> = {
  "Web Development": "from-blue-500 to-blue-600",
  "Data Science": "from-violet-500 to-violet-600",
  "Language": "from-emerald-500 to-emerald-600",
  "Science": "from-cyan-500 to-cyan-600",
};

export default function AdminRooms() {
  const { token } = useAuth();
  const { toast } = useToast();
  const [rooms, setRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [form, setForm] = useState({ name: "", description: "", subject: "" });

  const fetchRooms = () => {
    fetch(`${BASE}/api/rooms`, { headers: { Authorization: `Bearer ${token}` } })
      .then((r) => r.json()).then((d) => setRooms(d.rooms || []))
      .catch(() => {}).finally(() => setLoading(false));
  };

  useEffect(() => { fetchRooms(); }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch(`${BASE}/api/rooms`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify(form),
    });
    if (res.ok) { toast({ title: "Room created!" }); setOpen(false); setForm({ name: "", description: "", subject: "" }); fetchRooms(); }
    else { const d = await res.json(); toast({ title: "Error", description: d.error, variant: "destructive" }); }
  };

  const filtered = rooms.filter((r) =>
    r.name.toLowerCase().includes(search.toLowerCase()) ||
    (r.subject ?? "").toLowerCase().includes(search.toLowerCase())
  );

  return (
    <AppShell title="Academy Rooms" subtitle={`${rooms.length} rooms total`}
      actions={
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button size="sm" className="gap-2"><Plus className="w-4 h-4" />New Room</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>Create Academy Room</DialogTitle></DialogHeader>
            <form onSubmit={handleCreate} className="space-y-4 mt-2">
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Room Name</Label>
                <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Web Dev Batch B" required className="h-10" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Subject</Label>
                <Input value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} placeholder="e.g. Web Development" className="h-10" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Description</Label>
                <Textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="What will students learn here?" rows={3} />
              </div>
              <Button type="submit" className="w-full">Create Room</Button>
            </form>
          </DialogContent>
        </Dialog>
      }
    >
      <div className="p-6 space-y-5 fade-in-up">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input className="pl-9 h-10" placeholder="Search rooms…" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {[1,2,3].map((i) => <div key={i} className="h-52 shimmer rounded-xl" />)}
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20">
            <div className="w-14 h-14 rounded-2xl bg-muted/30 flex items-center justify-center mx-auto mb-3">
              <Building2 className="w-7 h-7 text-muted-foreground/40" />
            </div>
            <p className="font-semibold text-muted-foreground">No rooms found</p>
            <p className="text-sm text-muted-foreground/60 mt-1">Create your first academy room to get started</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {filtered.map((room) => {
              const grad = subjectColors[room.subject] ?? "from-primary to-accent";
              return (
                <Card key={room.id} className="card-hover overflow-hidden">
                  <div className={`h-1 bg-gradient-to-r ${grad}`} />
                  <CardContent className="p-5 space-y-4">
                    <div className="flex items-start gap-3">
                      <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${grad} flex items-center justify-center flex-shrink-0 opacity-80`}>
                        <Layers className="w-5 h-5 text-white" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-bold text-sm leading-tight">{room.name}</h3>
                        {room.subject && <Badge variant="outline" className="text-[10px] mt-1 font-medium">{room.subject}</Badge>}
                      </div>
                    </div>

                    {room.description && <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">{room.description}</p>}

                    <div className="grid grid-cols-2 gap-2">
                      <div className="flex items-center gap-2 p-2.5 rounded-lg bg-muted/30 border border-border">
                        <Users className="w-3.5 h-3.5 text-blue-400 flex-shrink-0" />
                        <div>
                          <p className="text-sm font-black">{room.student_count ?? 0}</p>
                          <p className="text-[10px] text-muted-foreground">Students</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 p-2.5 rounded-lg bg-muted/30 border border-border">
                        <BookOpen className="w-3.5 h-3.5 text-violet-400 flex-shrink-0" />
                        <div>
                          <p className="text-sm font-black">{room.course_count ?? 0}</p>
                          <p className="text-[10px] text-muted-foreground">Courses</p>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 pt-2 border-t border-border">
                      <div className="w-6 h-6 rounded-full bg-violet-500/20 flex items-center justify-center text-[10px] font-bold text-violet-300 uppercase">
                        {room.admin_name ? room.admin_name.slice(0, 2) : "—"}
                      </div>
                      <p className="text-xs text-muted-foreground truncate">
                        {room.admin_name ?? <span className="text-destructive/60">No admin assigned</span>}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </AppShell>
  );
}
