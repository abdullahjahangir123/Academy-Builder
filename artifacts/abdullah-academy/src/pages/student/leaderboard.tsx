import { useEffect, useState } from "react";
import { Trophy, TrendingUp, Crown, Zap } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/contexts/AuthContext";
import { cn } from "@/lib/utils";

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");
interface LeaderUser { id: number; name: string; points: number; role: string; }

const medalClass = (i: number) => {
  if (i === 0) return "bg-yellow-400/20 text-yellow-400 border-yellow-400/30";
  if (i === 1) return "bg-slate-400/20 text-slate-300 border-slate-400/30";
  if (i === 2) return "bg-orange-400/20 text-orange-400 border-orange-400/30";
  return "bg-muted text-muted-foreground border-border";
};

const getBadge = (pts: number) => {
  if (pts >= 500) return { label: "Scholar", color: "text-purple-400 border-purple-400/30 bg-purple-400/10" };
  if (pts >= 300) return { label: "Achiever", color: "text-blue-400 border-blue-400/30 bg-blue-400/10" };
  if (pts >= 100) return { label: "Learner", color: "text-emerald-400 border-emerald-400/30 bg-emerald-400/10" };
  return { label: "Starter", color: "text-muted-foreground border-border bg-muted/20" };
};

export default function StudentLeaderboard() {
  const { token, user } = useAuth();
  const [leaders, setLeaders] = useState<LeaderUser[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${BASE}/api/referrals/leaderboard`, { headers: { Authorization: `Bearer ${token}` } })
      .then((r) => r.json()).then((d) => setLeaders(d.leaderboard || []))
      .catch(() => {}).finally(() => setLoading(false));
  }, []);

  const myRank = leaders.findIndex((l) => l.id === user?.id) + 1;
  const myEntry = leaders.find((l) => l.id === user?.id);

  return (
    <AppShell title="Leaderboard" subtitle="Top learners ranked by points">
      <div className="p-6 space-y-5 fade-in-up">
        {/* My rank card */}
        {myEntry && (
          <div className="relative overflow-hidden rounded-2xl border border-primary/30 bg-gradient-to-br from-primary/15 via-primary/5 to-transparent p-5">
            <div className="absolute top-0 right-0 w-40 h-40 bg-primary/5 rounded-full -translate-y-1/2 translate-x-1/4" />
            <div className="relative z-10 flex items-center gap-4">
              <span className={cn("w-12 h-12 rounded-full flex items-center justify-center text-lg font-black border-2", medalClass(myRank - 1))}>
                {myRank <= 3 ? ["🥇","🥈","🥉"][myRank - 1] : myRank}
              </span>
              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary/40 to-accent/20 flex items-center justify-center text-sm font-bold text-primary uppercase border border-primary/20">
                {user?.name?.slice(0, 2)}
              </div>
              <div className="flex-1">
                <p className="font-bold">You — {user?.name}</p>
                <Badge variant="outline" className={cn("text-xs mt-0.5", getBadge(myEntry.points).color)}>{getBadge(myEntry.points).label}</Badge>
              </div>
              <div className="text-right">
                <p className="text-3xl font-black text-primary">{myEntry.points}</p>
                <p className="text-xs text-muted-foreground">total points</p>
              </div>
            </div>
          </div>
        )}

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <Trophy className="w-4 h-4 text-amber-400" />Full Rankings
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-1.5 pb-4">
            {loading ? [...Array(6)].map((_, i) => <div key={i} className="h-14 shimmer rounded-xl" />) :
              leaders.map((l, i) => {
                const badge = getBadge(l.points);
                const isMe = l.id === user?.id;
                return (
                  <div key={l.id} className={cn(
                    "flex items-center gap-3 p-3 rounded-xl border transition-all",
                    isMe ? "border-primary/40 bg-primary/10" : "border-border hover:bg-muted/20"
                  )}>
                    <span className={cn("w-9 h-9 rounded-full flex items-center justify-center text-sm font-black border flex-shrink-0", medalClass(i))}>
                      {i < 3 ? ["🥇","🥈","🥉"][i] : i + 1}
                    </span>
                    {i === 0 && <Crown className="w-3.5 h-3.5 text-yellow-400 -ml-1.5 flex-shrink-0" />}
                    <div className="w-9 h-9 rounded-full bg-gradient-to-br from-accent/30 to-accent/10 flex items-center justify-center text-xs font-bold text-accent uppercase flex-shrink-0">
                      {l.name.slice(0, 2)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold truncate">{l.name}{isMe && " (you)"}</p>
                      <Badge variant="outline" className={cn("text-[10px]", badge.color)}>{badge.label}</Badge>
                    </div>
                    <div className="flex items-center gap-1 text-primary flex-shrink-0">
                      <TrendingUp className="w-3.5 h-3.5" />
                      <span className="text-sm font-black">{l.points}</span>
                    </div>
                  </div>
                );
              })}
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
