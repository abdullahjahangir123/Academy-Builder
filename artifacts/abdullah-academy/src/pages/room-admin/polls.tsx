import { useState, useEffect } from "react";
import { Plus, BarChart2, Trash2, Loader2, X } from "lucide-react";
import AppShell from "@/components/layout/AppShell";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

interface PollOption { label: string; votes: number; }
interface Poll {
  id: number;
  question: string;
  options: PollOption[];
  totalVotes: number;
  myVote: number | null;
  authorName: string;
  createdAt: string;
  expiresAt?: string;
}

export default function RoomAdminPolls() {
  const { user, token } = useAuth();
  const { toast } = useToast();
  const [polls, setPolls] = useState<Poll[]>([]);
  const [loading, setLoading] = useState(true);
  const [roomId, setRoomId] = useState<number | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [question, setQuestion] = useState("");
  const [options, setOptions] = useState(["", ""]);
  const [saving, setSaving] = useState(false);

  const getRoomId = async () => {
    if (user?.roomId) return user.roomId;
    const res = await fetch(`${BASE}/api/dashboard/room-admin`, { headers: { Authorization: `Bearer ${token}` } });
    const data = await res.json();
    return data?.room?.id || null;
  };

  const fetchPolls = async (rid: number) => {
    const res = await fetch(`${BASE}/api/polls/${rid}`, { headers: { Authorization: `Bearer ${token}` } });
    if (res.ok) setPolls(await res.json());
    setLoading(false);
  };

  useEffect(() => {
    getRoomId().then((rid) => { if (rid) { setRoomId(rid); fetchPolls(rid); } else setLoading(false); });
  }, []);

  const addOption = () => setOptions((prev) => [...prev, ""]);
  const removeOption = (i: number) => setOptions((prev) => prev.filter((_, idx) => idx !== i));
  const updateOption = (i: number, val: string) => setOptions((prev) => prev.map((o, idx) => idx === i ? val : o));

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const validOptions = options.filter((o) => o.trim());
    if (!roomId || !question.trim() || validOptions.length < 2) {
      toast({ title: "Need a question and at least 2 options", variant: "destructive" });
      return;
    }
    setSaving(true);
    try {
      const res = await fetch(`${BASE}/api/polls/${roomId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ question: question.trim(), options: validOptions }),
      });
      if (!res.ok) throw new Error();
      const poll = await res.json();
      setPolls((prev) => [...prev, poll]);
      setQuestion(""); setOptions(["", ""]); setShowForm(false);
      toast({ title: "Poll created!" });
    } catch {
      toast({ title: "Failed to create poll", variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (pollId: number) => {
    if (!roomId) return;
    await fetch(`${BASE}/api/polls/${roomId}/${pollId}`, { method: "DELETE", headers: { Authorization: `Bearer ${token}` } });
    setPolls((prev) => prev.filter((p) => p.id !== pollId));
    toast({ title: "Poll deleted" });
  };

  return (
    <AppShell
      title="Polls"
      subtitle="Create polls to engage your students"
      actions={
        <Button onClick={() => setShowForm(!showForm)} className="gap-2">
          {showForm ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          {showForm ? "Cancel" : "New Poll"}
        </Button>
      }
    >
      <div className="space-y-6 max-w-2xl">
        {showForm && (
          <div className="glass rounded-2xl p-6 fade-in-up">
            <h3 className="font-semibold mb-4">Create a Poll</h3>
            <form onSubmit={handleCreate} className="space-y-4">
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Question</Label>
                <Input value={question} onChange={(e) => setQuestion(e.target.value)} placeholder="Ask a question…" className="h-11" required />
              </div>
              <div className="space-y-2">
                <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Options</Label>
                {options.map((opt, i) => (
                  <div key={i} className="flex gap-2">
                    <Input value={opt} onChange={(e) => updateOption(i, e.target.value)} placeholder={`Option ${i + 1}`} className="h-10 flex-1" />
                    {options.length > 2 && (
                      <Button type="button" size="icon" variant="ghost" onClick={() => removeOption(i)} className="h-10 w-10 flex-shrink-0">
                        <X className="w-4 h-4" />
                      </Button>
                    )}
                  </div>
                ))}
                <Button type="button" variant="outline" size="sm" onClick={addOption} className="gap-1 mt-1">
                  <Plus className="w-3.5 h-3.5" /> Add Option
                </Button>
              </div>
              <Button type="submit" disabled={saving} className="gap-2">
                {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <BarChart2 className="w-4 h-4" />}
                {saving ? "Creating…" : "Create Poll"}
              </Button>
            </form>
          </div>
        )}

        {loading ? (
          <div className="space-y-4">
            {[1, 2].map((i) => <div key={i} className="glass rounded-2xl p-6 h-32 animate-pulse" />)}
          </div>
        ) : polls.length === 0 ? (
          <div className="glass rounded-2xl p-12 flex flex-col items-center gap-3 text-muted-foreground">
            <BarChart2 className="w-10 h-10 opacity-30" />
            <p className="text-sm">No polls yet. Create one to engage your students!</p>
          </div>
        ) : (
          <div className="space-y-4">
            {polls.map((poll) => (
              <div key={poll.id} className="glass rounded-2xl p-5 group">
                <div className="flex items-start justify-between gap-2 mb-4">
                  <p className="font-semibold text-sm">{poll.question}</p>
                  <button onClick={() => handleDelete(poll.id)} className="opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground hover:text-destructive flex-shrink-0">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                <div className="space-y-2">
                  {poll.options.map((opt, i) => {
                    const pct = poll.totalVotes > 0 ? Math.round((opt.votes / poll.totalVotes) * 100) : 0;
                    return (
                      <div key={i}>
                        <div className="flex justify-between text-xs mb-1">
                          <span className="text-muted-foreground">{opt.label}</span>
                          <span className="font-semibold">{opt.votes} votes ({pct}%)</span>
                        </div>
                        <div className="h-2 rounded-full bg-white/5 overflow-hidden">
                          <div className="h-full bg-gradient-to-r from-primary to-accent rounded-full transition-all duration-500" style={{ width: `${pct}%` }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
                <p className="text-xs text-muted-foreground mt-3">{poll.totalVotes} total vote{poll.totalVotes !== 1 ? "s" : ""}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
