import { useEffect, useState } from "react";
import { Trophy, TrendingUp, Award, Star, Zap } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/contexts/AuthContext";

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

interface LeaderUser { id: number; name: string; points: number; role: string; }

const medalColor = (i: number) => {
  if (i === 0) return "bg-yellow-500/20 text-yellow-400 border-yellow-500/30";
  if (i === 1) return "bg-slate-400/20 text-slate-300 border-slate-400/30";
  if (i === 2) return "bg-orange-500/20 text-orange-400 border-orange-500/30";
  return "bg-muted text-muted-foreground border-border";
};

const pointBadges = [
  { threshold: 500, label: "Scholar", color: "text-purple-400 border-purple-400/30" },
  { threshold: 300, label: "Achiever", color: "text-blue-400 border-blue-400/30" },
  { threshold: 100, label: "Learner", color: "text-green-400 border-green-400/30" },
];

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
  const getBadge = (points: number) => pointBadges.find((b) => points >= b.threshold) ?? { label: "Starter", color: "text-muted-foreground border-border" };

  return (
    <AppShell>
      <div className="p-6 space-y-6">
        <div>
          <h1 className="text-2xl font-bold">Leaderboard</h1>
          <p className="text-muted-foreground text-sm mt-1">Top learners ranked by points</p>
        </div>

        {myEntry && (
          <Card className="border-primary/30 bg-primary/5">
            <CardContent className="p-4 flex items-center gap-4">
              <span className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold border ${medalColor(myRank - 1)}`}>
                {myRank > 3 ? myRank : ["🥇", "🥈", "🥉"][myRank - 1]}
              </span>
              <div className="w-10 h-10 rounded-full bg-accent/20 flex items-center justify-center text-sm font-bold text-accent uppercase">
                {user?.name?.slice(0, 2)}
              </div>
              <div className="flex-1">
                <p className="font-semibold text-sm">You ({user?.name})</p>
                <Badge variant="outline" className={`text-xs mt-0.5 ${getBadge(myEntry.points).color}`}>{getBadge(myEntry.points).label}</Badge>
              </div>
              <div className="text-right">
                <p className="text-2xl font-black text-primary">{myEntry.points}</p>
                <p className="text-xs text-muted-foreground">points</p>
              </div>
            </CardContent>
          </Card>
        )}

        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2 text-base"><Trophy className="w-4 h-4 text-accent" />Rankings</CardTitle></CardHeader>
          <CardContent className="space-y-2 pb-4">
            {loading ? [...Array(6)].map((_, i) => <div key={i} className="h-14 bg-muted/30 rounded-lg animate-pulse" />) :
              leaders.map((l, i) => {
                const badge = getBadge(l.points);
                const isMe = l.id === user?.id;
                return (
                  <div key={l.id} className={`flex items-center gap-3 p-3 rounded-lg border transition-colors ${isMe ? "border-primary/40 bg-primary/10" : "border-border hover:bg-muted/30"}`}>
                    <span className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold border flex-shrink-0 ${medalColor(i)}`}>
                      {i < 3 ? ["🥇", "🥈", "🥉"][i] : i + 1}
                    </span>
                    <div className="w-9 h-9 rounded-full bg-accent/20 flex items-center justify-center text-xs font-bold text-accent uppercase flex-shrink-0">
                      {l.name.slice(0, 2)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium">{l.name}{isMe && " (you)"}</p>
                      <Badge variant="outline" className={`text-xs ${badge.color}`}>{badge.label}</Badge>
                    </div>
                    <div className="flex items-center gap-1 text-primary flex-shrink-0">
                      <TrendingUp className="w-3.5 h-3.5" />
                      <span className="text-sm font-bold">{l.points}</span>
                    </div>
                  </div>
                );
              })
            }
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
