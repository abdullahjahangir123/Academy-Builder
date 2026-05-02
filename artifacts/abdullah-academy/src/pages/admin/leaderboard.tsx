import { useEffect, useState } from "react";
import { Trophy, TrendingUp, Zap, Star, Crown } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/contexts/AuthContext";
import { cn } from "@/lib/utils";

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");
interface LeaderUser { id: number; name: string; points: number; role: string; referral_code: string; }

const medalClass = (i: number) => {
  if (i === 0) return "bg-yellow-400/20 text-yellow-400 border-yellow-400/30";
  if (i === 1) return "bg-slate-400/20 text-slate-300 border-slate-400/30";
  if (i === 2) return "bg-orange-400/20 text-orange-400 border-orange-400/30";
  return "bg-muted text-muted-foreground border-border";
};

const getBadge = (pts: number) => {
  if (pts >= 500) return { label: "Scholar", color: "text-purple-400 border-purple-400/30" };
  if (pts >= 300) return { label: "Achiever", color: "text-blue-400 border-blue-400/30" };
  if (pts >= 100) return { label: "Learner", color: "text-emerald-400 border-emerald-400/30" };
  return { label: "Starter", color: "text-muted-foreground border-border" };
};

export default function AdminLeaderboard() {
  const { token } = useAuth();
  const [leaders, setLeaders] = useState<LeaderUser[]>([]);
  const [referralStats, setReferralStats] = useState<{ totalReferrals: number; pointsAwarded: number } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch(`${BASE}/api/referrals/leaderboard`, { headers: { Authorization: `Bearer ${token}` } }).then((r) => r.json()),
      fetch(`${BASE}/api/referrals/stats`, { headers: { Authorization: `Bearer ${token}` } }).then((r) => r.json()),
    ]).then(([lb, rs]) => { setLeaders(lb.leaderboard || []); setReferralStats(rs); })
      .catch(() => {}).finally(() => setLoading(false));
  }, [token]);

  const top3 = leaders.slice(0, 3);

  return (
    <AppShell title="Leaderboard & Referrals" subtitle="Student rankings based on points & activity">
      <div className="p-6 space-y-6 fade-in-up">
        {/* Stats */}
        <div className="grid grid-cols-2 gap-4">
          <Card className="card-hover">
            <CardContent className="p-5 flex items-center gap-4">
              <div className="w-11 h-11 rounded-xl bg-violet-400/10 flex items-center justify-center">
                <Zap className="w-5 h-5 text-violet-400" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground font-medium uppercase tracking-wider">Total Referrals</p>
                <p className="text-3xl font-black text-violet-400">{loading ? "—" : referralStats?.totalReferrals ?? 0}</p>
              </div>
            </CardContent>
          </Card>
          <Card className="card-hover">
            <CardContent className="p-5 flex items-center gap-4">
              <div className="w-11 h-11 rounded-xl bg-amber-400/10 flex items-center justify-center">
                <Star className="w-5 h-5 text-amber-400" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground font-medium uppercase tracking-wider">Points Awarded</p>
                <p className="text-3xl font-black text-amber-400">{loading ? "—" : referralStats?.pointsAwarded ?? 0}</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Podium */}
        {!loading && top3.length > 0 && (
          <Card>
            <CardContent className="p-8">
              <div className="flex items-end justify-center gap-6">
                {[top3[1], top3[0], top3[2]].map((u, idx) => {
                  if (!u) return <div key={idx} className="w-24" />;
                  const rank = leaders.indexOf(u);
                  const podiumH = rank === 0 ? "h-28" : rank === 1 ? "h-20" : "h-16";
                  const colors = ["bg-yellow-400/15 border-yellow-400/30 text-yellow-400", "bg-slate-400/15 border-slate-400/30 text-slate-300", "bg-orange-400/15 border-orange-400/30 text-orange-400"];
                  const avatarGrads = ["from-yellow-500 to-yellow-600", "from-slate-500 to-slate-600", "from-orange-500 to-orange-600"];
                  return (
                    <div key={u.id} className="flex flex-col items-center gap-2">
                      {rank === 0 && <Crown className="w-5 h-5 text-yellow-400 animate-pulse" />}
                      <div className={cn("w-12 h-12 rounded-full bg-gradient-to-br flex items-center justify-center text-sm font-bold text-white uppercase", avatarGrads[rank])}>
                        {u.name.slice(0, 2)}
                      </div>
                      <p className="text-xs font-bold text-center max-w-[80px] truncate">{u.name.split(" ")[0]}</p>
                      <p className="text-xs text-primary font-black">{u.points} pts</p>
                      <div className={cn("w-24 rounded-t-xl border flex items-center justify-center font-black text-xl", podiumH, colors[rank])}>
                        {rank + 1}
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Full rankings */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <Trophy className="w-4 h-4 text-amber-400" />Full Rankings
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-1.5 pb-4">
            {loading ? [...Array(6)].map((_, i) => <div key={i} className="h-14 shimmer rounded-lg" />) :
              leaders.map((u, i) => {
                const badge = getBadge(u.points);
                return (
                  <div key={u.id} className={cn("flex items-center gap-3 p-3 rounded-xl border transition-all", i < 3 ? "border-primary/20 bg-primary/5" : "border-border hover:bg-muted/20")}>
                    <span className={cn("w-8 h-8 rounded-full flex items-center justify-center text-xs font-black border flex-shrink-0", medalClass(i))}>
                      {i < 3 ? ["🥇","🥈","🥉"][i] : i + 1}
                    </span>
                    <div className="w-9 h-9 rounded-full bg-gradient-to-br from-accent/30 to-accent/10 flex items-center justify-center text-xs font-bold text-accent uppercase flex-shrink-0">
                      {u.name.slice(0, 2)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold truncate">{u.name}</p>
                      <Badge variant="outline" className={cn("text-[10px]", badge.color)}>{badge.label}</Badge>
                    </div>
                    <span className="text-xs font-mono bg-muted/50 px-2 py-1 rounded text-muted-foreground border border-border">{u.referral_code}</span>
                    <div className="flex items-center gap-1 text-primary flex-shrink-0">
                      <TrendingUp className="w-3.5 h-3.5" />
                      <span className="text-sm font-black">{u.points}</span>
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
