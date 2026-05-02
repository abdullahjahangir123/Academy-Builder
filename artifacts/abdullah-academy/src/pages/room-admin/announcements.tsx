import { useState, useEffect } from "react";
import { Plus, Pin, Trash2, Loader2, Megaphone, X } from "lucide-react";
import AppShell from "@/components/layout/AppShell";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

interface Announcement {
  id: number;
  roomId: number;
  authorId: number;
  authorName: string;
  title: string;
  content: string;
  isPinned: boolean;
  createdAt: string;
}

export default function RoomAdminAnnouncements() {
  const { user, token } = useAuth();
  const { toast } = useToast();
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [loading, setLoading] = useState(true);
  const [roomId, setRoomId] = useState<number | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [isPinned, setIsPinned] = useState(false);
  const [saving, setSaving] = useState(false);

  const getRoomId = async () => {
    if (user?.roomId) return user.roomId;
    const res = await fetch(`${BASE}/api/dashboard/room-admin`, { headers: { Authorization: `Bearer ${token}` } });
    const data = await res.json();
    return data?.room?.id || null;
  };

  const fetchAnnouncements = async (rid: number) => {
    const res = await fetch(`${BASE}/api/announcements/${rid}`, { headers: { Authorization: `Bearer ${token}` } });
    if (res.ok) setAnnouncements(await res.json());
    setLoading(false);
  };

  useEffect(() => {
    getRoomId().then((rid) => {
      if (rid) { setRoomId(rid); fetchAnnouncements(rid); }
      else setLoading(false);
    });
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!roomId || !title.trim() || !content.trim()) return;
    setSaving(true);
    try {
      const res = await fetch(`${BASE}/api/announcements/${roomId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ title, content, isPinned }),
      });
      if (!res.ok) throw new Error("Failed to create");
      const item = await res.json();
      setAnnouncements((prev) => [item, ...prev].sort((a, b) => (b.isPinned ? 1 : 0) - (a.isPinned ? 1 : 0)));
      setTitle(""); setContent(""); setIsPinned(false); setShowForm(false);
      toast({ title: "Announcement posted!" });
    } catch {
      toast({ title: "Failed to post", variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!roomId) return;
    await fetch(`${BASE}/api/announcements/${roomId}/${id}`, { method: "DELETE", headers: { Authorization: `Bearer ${token}` } });
    setAnnouncements((prev) => prev.filter((a) => a.id !== id));
    toast({ title: "Deleted" });
  };

  const pinned = announcements.filter((a) => a.isPinned);
  const regular = announcements.filter((a) => !a.isPinned);

  return (
    <AppShell
      title="Announcements"
      subtitle="Post updates and important information for your students"
      actions={
        <Button onClick={() => setShowForm(!showForm)} className="gap-2">
          {showForm ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          {showForm ? "Cancel" : "New Announcement"}
        </Button>
      }
    >
      <div className="space-y-6 max-w-3xl">
        {showForm && (
          <div className="glass rounded-2xl p-6 fade-in-up">
            <h3 className="font-semibold mb-4">New Announcement</h3>
            <form onSubmit={handleCreate} className="space-y-4">
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Title</Label>
                <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Announcement title" className="h-11" required />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Content</Label>
                <textarea
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="Write your announcement here…"
                  rows={4}
                  required
                  className="w-full rounded-lg border border-border bg-input px-3 py-2.5 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-ring"
                />
              </div>
              <label className="flex items-center gap-2 cursor-pointer w-fit">
                <input type="checkbox" checked={isPinned} onChange={(e) => setIsPinned(e.target.checked)} className="w-4 h-4 accent-primary" />
                <span className="text-sm font-medium flex items-center gap-1.5"><Pin className="w-3.5 h-3.5 text-primary" /> Pin this announcement</span>
              </label>
              <Button type="submit" disabled={saving} className="gap-2">
                {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Megaphone className="w-4 h-4" />}
                {saving ? "Posting…" : "Post Announcement"}
              </Button>
            </form>
          </div>
        )}

        {loading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="glass rounded-2xl p-6 animate-pulse">
                <div className="h-4 bg-white/5 rounded w-1/3 mb-3" />
                <div className="h-3 bg-white/5 rounded w-2/3 mb-2" />
                <div className="h-3 bg-white/5 rounded w-1/2" />
              </div>
            ))}
          </div>
        ) : announcements.length === 0 ? (
          <div className="glass rounded-2xl p-12 flex flex-col items-center gap-3 text-muted-foreground">
            <Megaphone className="w-10 h-10 opacity-30" />
            <p className="text-sm">No announcements yet. Post your first one!</p>
          </div>
        ) : (
          <div className="space-y-4">
            {pinned.length > 0 && (
              <>
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-widest flex items-center gap-1.5"><Pin className="w-3 h-3 text-primary" /> Pinned</p>
                {pinned.map((a) => <AnnouncementCard key={a.id} item={a} onDelete={handleDelete} />)}
              </>
            )}
            {regular.length > 0 && (
              <>
                {pinned.length > 0 && <p className="text-xs font-semibold text-muted-foreground uppercase tracking-widest mt-2">Recent</p>}
                {regular.map((a) => <AnnouncementCard key={a.id} item={a} onDelete={handleDelete} />)}
              </>
            )}
          </div>
        )}
      </div>
    </AppShell>
  );
}

function AnnouncementCard({ item, onDelete }: { item: Announcement; onDelete: (id: number) => void }) {
  return (
    <div className={cn("glass rounded-2xl p-5 group card-hover", item.isPinned ? "border-primary/30 bg-primary/5" : "")}>
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1.5">
            {item.isPinned && <Pin className="w-3.5 h-3.5 text-primary flex-shrink-0" />}
            <p className="font-semibold text-sm truncate">{item.title}</p>
          </div>
          <p className="text-sm text-muted-foreground leading-relaxed whitespace-pre-wrap">{item.content}</p>
          <p className="text-xs text-muted-foreground/60 mt-3">
            By {item.authorName} · {new Date(item.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
          </p>
        </div>
        <button
          onClick={() => onDelete(item.id)}
          className="opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground hover:text-destructive flex-shrink-0 p-1"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
