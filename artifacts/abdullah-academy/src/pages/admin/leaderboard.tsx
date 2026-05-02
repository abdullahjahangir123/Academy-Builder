import { useEffect, useState } from "react";
import { Trophy, TrendingUp, Star, Award, Zap } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/contexts/AuthContext";

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

interface LeaderUser { id: number; name: string; points: number; role: string; referral_code: string; }

const medalColor = (i: number) => {
  if (i === 0) return "bg-yellow-500/20 text-yellow-400 border-yellow-500/30";
  if (i === 1) return "bg-slate-400/20 text-slate-300 border-slate-400/30";
  if (i === 2) return "bg-orange-500/20 text-orange-400 border-orange-500/30";
  return "bg-muted text-muted-foreground border-border";
};

export default function AdminLeaderboard() {
  const { token } = useAuth();
  const [leaders, setLeaders] = useState<LeaderUser[]>([]);
  const [referralStats, setReferralStats] = useState<{totalReferrals: number; pointsAwarded: number} | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch(`${BASE}/api/referrals/leaderboard`, { headers: { Authorization: `Bearer ${token}` } }).then((r) => r.json()),
      fetch(`${BASE}/api/referrals/stats`, { headers: { Authorization: `Bearer ${token}` } }).then((r) => r.json()),
    ]).then(([lb, rs]) => {
      setLeaders(lb.leaderboard || []);
      setReferralStats(rs);
    }).catch(() => {}).finally(() => setLoading(false));
  }, [token]);

  const top3 = leaders.slice(0, 3);
  const rest = leaders.slice(3);

  return (
    <AppShell>
      <div className="p-6 space-y-6">
        <div>
          <h1 className="text-2xl font-bold">Leaderboard & Referrals</h1>
          <p className="text-muted-foreground text-sm mt-1">Student rankings based on points & activity</p>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <Card>
            <CardContent className="p-5 flex items-center gap-4">
              <div className="w-11 h-11 rounded-xl bg-accent/10 flex items-center justify-center"><Zap className="w-5 h-5 text-accent" /></div>
              <div><p className="text-sm text-muted-foreground">Total Referrals</p><p className="text-2xl font-bold text-accent">{referralStats?.totalReferrals ?? 0}</p></div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-5 flex items-center gap-4">
              <div className="w-11 h-11 rounded-xl bg-primary/10 flex items-center justify-center"><Star className="w-5 h-5 text-primary" /></div>
              <div><p className="text-sm text-muted-foreground">Points Awarded</p><p className="text-2xl font-bold text-primary">{referralStats?.pointsAwarded ?? 0}</p></div>
            </CardContent>
          </Card>
        </div>

        {!loading && top3.length > 0 && (
          <div className="flex items-end justify-center gap-4 py-4">
            {[top3[1], top3[0], top3[2]].map((u, idx) => {
              if (!u) return <div key={idx} className="w-24" />;
              const rank = u === top3[0] ? 1 : u === top3[1] ? 2 : 3;
              const heights = [rank === 1 ? "h-32" : rank === 2 ? "h-24" : "h-20"];
              return (
                <div key={u.id} className="flex flex-col items-center gap-2">
                  <div className="w-12 h-12 rounded-full bg-accent/20 flex items-center justify-center text-sm font-bold text-accent uppercase">
                    {u.name.slice(0, 2)}
                  </div>
                  <p className="text-xs font-medium text-center">{u.name.split(" ")[0]}</p>
                  <p className="text-xs text-primary font-bold">{u.points} pts</p>
                  <div className={`w-20 ${rank === 1 ? "h-32" : rank === 2 ? "h-24" : "h-20"} rounded-t-lg ${rank === 1 ? "bg-yellow-500/20 border-yellow-500/30" : rank === 2 ? "bg-slate-400/20 border-slate-400/30" : "bg-orange-500/20 border-orange-500/30"} border flex items-center justify-center`}>
                    <span className={`text-xl font-black ${rank === 1 ? "text-yellow-400" : rank === 2 ? "text-slate-300" : "text-orange-400"}`}>{rank}</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2 text-base"><Trophy className="w-4 h-4 text-accent" />Full Rankings</CardTitle></CardHeader>
          <CardContent className="space-y-2 pb-4">
            {loading ? [...Array(5)].map((_, i) => <div key={i} className="h-12 bg-muted/30 rounded-lg animate-pulse" />) :
              leaders.map((u, i) => (
                <div key={u.id} className={`flex items-center gap-3 p-3 rounded-lg border ${i < 3 ? "border-primary/20 bg-primary/5" : "border-border hover:bg-muted/30"} transition-colors`}>
                  <span className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold border ${medalColor(i)}`}>{i + 1}</span>
                  <div className="w-8 h-8 rounded-full bg-accent/20 flex items-center justify-center text-xs font-bold text-accent uppercase">{u.name.slice(0, 2)}</div>
                  <span className="flex-1 text-sm font-medium">{u.name}</span>
                  <Badge variant="outline" className="text-xs font-mono">{u.referral_code}</Badge>
                  <div className="flex items-center gap-1 text-primary">
                    <TrendingUp className="w-3.5 h-3.5" />
                    <span className="text-sm font-bold">{u.points}</span>
                  </div>
                </div>
              ))
            }
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
