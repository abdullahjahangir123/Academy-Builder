import { useState, useEffect } from "react";
import { BarChart2, Loader2, CheckCircle2 } from "lucide-react";
import AppShell from "@/components/layout/AppShell";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

interface PollOption { label: string; votes: number; }
interface Poll {
  id: number;
  question: string;
  options: PollOption[];
  totalVotes: number;
  myVote: number | null;
  authorName: string;
  roomId: number;
  createdAt: string;
}

export default function StudentPolls() {
  const { user, token } = useAuth();
  const { toast } = useToast();
  const [polls, setPolls] = useState<Poll[]>([]);
  const [loading, setLoading] = useState(true);
  const [voting, setVoting] = useState<number | null>(null);

  useEffect(() => {
    const roomId = user?.roomId;
    if (!roomId) { setLoading(false); return; }
    fetch(`${BASE}/api/polls/${roomId}`, { headers: { Authorization: `Bearer ${token}` } })
      .then((r) => r.json())
      .then((data) => setPolls(Array.isArray(data) ? data : []))
      .finally(() => setLoading(false));
  }, [user, token]);

  const handleVote = async (poll: Poll, optionIndex: number) => {
    if (poll.myVote !== null) return;
    setVoting(poll.id);
    try {
      const res = await fetch(`${BASE}/api/polls/${poll.roomId}/${poll.id}/vote`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ optionIndex }),
      });
      if (!res.ok) {
        const d = await res.json();
        throw new Error(d.error);
      }
      setPolls((prev) =>
        prev.map((p) => {
          if (p.id !== poll.id) return p;
          return {
            ...p,
            myVote: optionIndex,
            totalVotes: p.totalVotes + 1,
            options: p.options.map((o, i) => i === optionIndex ? { ...o, votes: o.votes + 1 } : o),
          };
        })
      );
      toast({ title: "Vote recorded!" });
    } catch (err: unknown) {
      toast({ title: "Error", description: err instanceof Error ? err.message : "Failed to vote", variant: "destructive" });
    } finally {
      setVoting(null);
    }
  };

  return (
    <AppShell title="Polls" subtitle="Vote on questions from your teacher">
      <div className="max-w-2xl space-y-4">
        {loading ? (
          <div className="space-y-4">
            {[1, 2].map((i) => <div key={i} className="glass rounded-2xl p-6 h-40 animate-pulse" />)}
          </div>
        ) : !user?.roomId ? (
          <div className="glass rounded-2xl p-12 flex flex-col items-center gap-3 text-muted-foreground">
            <BarChart2 className="w-10 h-10 opacity-30" />
            <p className="text-sm">You are not enrolled in any room.</p>
          </div>
        ) : polls.length === 0 ? (
          <div className="glass rounded-2xl p-12 flex flex-col items-center gap-3 text-muted-foreground">
            <BarChart2 className="w-10 h-10 opacity-30" />
            <p className="text-sm">No active polls right now. Check back later!</p>
          </div>
        ) : (
          polls.map((poll) => {
            const hasVoted = poll.myVote !== null;
            return (
              <div key={poll.id} className="glass rounded-2xl p-5">
                <div className="flex items-start justify-between gap-2 mb-4">
                  <p className="font-semibold text-sm">{poll.question}</p>
                  {hasVoted && <span className="text-xs text-emerald-400 flex items-center gap-1 flex-shrink-0"><CheckCircle2 className="w-3.5 h-3.5" /> Voted</span>}
                </div>
                <div className="space-y-2">
                  {poll.options.map((opt, i) => {
                    const pct = poll.totalVotes > 0 ? Math.round((opt.votes / poll.totalVotes) * 100) : 0;
                    const isMyVote = poll.myVote === i;
                    if (hasVoted) {
                      return (
                        <div key={i} className={cn("rounded-lg p-3 border transition-all", isMyVote ? "border-primary/50 bg-primary/10" : "border-border bg-white/2")}>
                          <div className="flex justify-between text-xs mb-1.5">
                            <span className={cn("font-medium", isMyVote ? "text-primary" : "text-muted-foreground")}>{opt.label}</span>
                            <span className={cn("font-semibold", isMyVote ? "text-primary" : "")}>{pct}%</span>
                          </div>
                          <div className="h-1.5 rounded-full bg-white/5 overflow-hidden">
                            <div className={cn("h-full rounded-full transition-all duration-500", isMyVote ? "bg-primary" : "bg-white/20")} style={{ width: `${pct}%` }} />
                          </div>
                        </div>
                      );
                    }
                    return (
                      <button
                        key={i}
                        disabled={voting === poll.id}
                        onClick={() => handleVote(poll, i)}
                        className="w-full text-left rounded-lg p-3 border border-border hover:border-primary/40 hover:bg-primary/5 transition-all text-sm font-medium text-muted-foreground hover:text-foreground"
                      >
                        {voting === poll.id ? <Loader2 className="w-3.5 h-3.5 animate-spin inline mr-2" /> : null}
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
                <p className="text-xs text-muted-foreground mt-3">{poll.totalVotes} vote{poll.totalVotes !== 1 ? "s" : ""} · by {poll.authorName}</p>
              </div>
            );
          })
        )}
      </div>
    </AppShell>
  );
}
