import { useState, useEffect } from "react";
import { Pin, Megaphone, Loader2 } from "lucide-react";
import AppShell from "@/components/layout/AppShell";
import { useAuth } from "@/contexts/AuthContext";
import { cn } from "@/lib/utils";

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

interface Announcement {
  id: number;
  authorName: string;
  title: string;
  content: string;
  isPinned: boolean;
  createdAt: string;
}

export default function StudentAnnouncements() {
  const { user, token } = useAuth();
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const roomId = user?.roomId;
    if (!roomId) { setLoading(false); return; }
    fetch(`${BASE}/api/announcements/${roomId}`, { headers: { Authorization: `Bearer ${token}` } })
      .then((r) => r.json())
      .then((data) => setAnnouncements(Array.isArray(data) ? data : []))
      .finally(() => setLoading(false));
  }, [user, token]);

  const pinned = announcements.filter((a) => a.isPinned);
  const regular = announcements.filter((a) => !a.isPinned);

  return (
    <AppShell title="Announcements" subtitle="Updates and important news from your teacher">
      <div className="max-w-3xl space-y-4">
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
        ) : !user?.roomId ? (
          <div className="glass rounded-2xl p-12 flex flex-col items-center gap-3 text-muted-foreground">
            <Megaphone className="w-10 h-10 opacity-30" />
            <p className="text-sm">You are not enrolled in any room.</p>
          </div>
        ) : announcements.length === 0 ? (
          <div className="glass rounded-2xl p-12 flex flex-col items-center gap-3 text-muted-foreground">
            <Megaphone className="w-10 h-10 opacity-30" />
            <p className="text-sm">No announcements yet. Check back later!</p>
          </div>
        ) : (
          <>
            {pinned.length > 0 && (
              <div className="space-y-3">
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-widest flex items-center gap-1.5">
                  <Pin className="w-3 h-3 text-primary" /> Pinned
                </p>
                {pinned.map((a) => (
                  <div key={a.id} className="glass rounded-2xl p-5 border-primary/30 bg-primary/5">
                    <div className="flex items-center gap-2 mb-1.5">
                      <Pin className="w-3.5 h-3.5 text-primary" />
                      <p className="font-semibold text-sm">{a.title}</p>
                    </div>
                    <p className="text-sm text-muted-foreground leading-relaxed whitespace-pre-wrap">{a.content}</p>
                    <p className="text-xs text-muted-foreground/60 mt-3">
                      {a.authorName} · {new Date(a.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                    </p>
                  </div>
                ))}
              </div>
            )}
            {regular.length > 0 && (
              <div className="space-y-3">
                {pinned.length > 0 && <p className="text-xs font-semibold text-muted-foreground uppercase tracking-widest">Recent</p>}
                {regular.map((a) => (
                  <div key={a.id} className="glass rounded-2xl p-5 card-hover">
                    <p className="font-semibold text-sm mb-1.5">{a.title}</p>
                    <p className="text-sm text-muted-foreground leading-relaxed whitespace-pre-wrap">{a.content}</p>
                    <p className="text-xs text-muted-foreground/60 mt-3">
                      {a.authorName} · {new Date(a.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </AppShell>
  );
}
