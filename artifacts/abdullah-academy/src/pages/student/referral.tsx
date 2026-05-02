import { useEffect, useState } from "react";
import { Copy, Check, Users, Gift, Zap, TrendingUp, Share2, ChevronRight } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");
interface ReferralData { referral_code: string; total_referrals: number; points_earned: number; referred_users: Array<{ name: string; joined_at: string; points_awarded: number }>; }

const steps = [
  { n: "1", text: "Share your unique referral code with friends" },
  { n: "2", text: "Friends register using your code" },
  { n: "3", text: "You earn 50 points per successful referral" },
  { n: "4", text: "Climb the leaderboard and unlock achievements!" },
];

export default function StudentReferral() {
  const { token, user } = useAuth();
  const { toast } = useToast();
  const [data, setData] = useState<ReferralData | null>(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    fetch(`${BASE}/api/referrals/my`, { headers: { Authorization: `Bearer ${token}` } })
      .then((r) => r.json()).then(setData).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const referralCode = data?.referral_code ?? user?.referralCode ?? "—";

  const copyCode = async () => {
    await navigator.clipboard.writeText(referralCode);
    setCopied(true);
    toast({ title: "Referral code copied!" });
    setTimeout(() => setCopied(false), 2000);
  };

  const shareLink = async () => {
    const text = `Join me on Abdullah Academy! Use code: ${referralCode}`;
    if (navigator.share) { await navigator.share({ title: "Abdullah Academy", text }); }
    else { await navigator.clipboard.writeText(text); toast({ title: "Share text copied!" }); }
  };

  return (
    <AppShell title="Referral Program" subtitle="Earn points for every friend you invite">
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
                <p className="text-3xl font-black text-violet-400">{loading ? "—" : data?.total_referrals ?? 0}</p>
              </div>
            </CardContent>
          </Card>
          <Card className="card-hover">
            <CardContent className="p-5 flex items-center gap-4">
              <div className="w-11 h-11 rounded-xl bg-primary/10 flex items-center justify-center">
                <TrendingUp className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground font-medium uppercase tracking-wider">Points Earned</p>
                <p className="text-3xl font-black text-primary">{loading ? "—" : data?.points_earned ?? 0}</p>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          <div className="xl:col-span-2 space-y-4">
            {/* Referral code card */}
            <div className="relative overflow-hidden rounded-2xl border border-primary/30 bg-gradient-to-br from-primary/10 via-accent/5 to-transparent p-6">
              <div className="absolute top-0 right-0 w-48 h-48 bg-accent/5 rounded-full -translate-y-1/4 translate-x-1/4" />
              <div className="relative z-10 space-y-5">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-primary/20 border border-primary/20 flex items-center justify-center">
                    <Gift className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <h2 className="font-bold text-lg">Your Referral Code</h2>
                    <p className="text-sm text-muted-foreground">Earn 50 points per successful referral</p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="flex-1 px-6 py-4 rounded-xl bg-background border border-border font-mono text-2xl font-black tracking-[0.3em] text-center text-primary">
                    {referralCode}
                  </div>
                  <button onClick={copyCode} className="w-12 h-12 rounded-xl border border-border bg-card hover:bg-primary/10 hover:border-primary/30 flex items-center justify-center transition-all">
                    {copied ? <Check className="w-5 h-5 text-emerald-400" /> : <Copy className="w-5 h-5" />}
                  </button>
                </div>

                <Button className="w-full gap-2" onClick={shareLink}>
                  <Share2 className="w-4 h-4" />Share Invitation
                </Button>
              </div>
            </div>

            {/* Invited friends */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-semibold flex items-center gap-2">
                  <Users className="w-4 h-4 text-accent" />Invited Friends
                </CardTitle>
              </CardHeader>
              <CardContent>
                {loading ? (
                  <div className="space-y-2">{[1,2,3].map((i) => <div key={i} className="h-12 shimmer rounded-lg" />)}</div>
                ) : (data?.referred_users ?? []).length === 0 ? (
                  <div className="text-center py-8">
                    <Users className="w-10 h-10 text-muted-foreground/30 mx-auto mb-2" />
                    <p className="text-sm text-muted-foreground">No referrals yet. Start sharing!</p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {(data?.referred_users ?? []).map((r, i) => (
                      <div key={i} className="flex items-center gap-3 p-3 rounded-xl border border-border hover:bg-muted/20 transition-all">
                        <div className="w-9 h-9 rounded-full bg-gradient-to-br from-emerald-500/30 to-emerald-500/10 flex items-center justify-center text-xs font-bold text-emerald-400 uppercase">
                          {r.name.slice(0, 2)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold">{r.name}</p>
                          <p className="text-xs text-muted-foreground">{new Date(r.joined_at).toLocaleDateString()}</p>
                        </div>
                        <Badge variant="outline" className="text-xs text-emerald-400 border-emerald-400/30 bg-emerald-400/10 font-bold">+{r.points_awarded} pts</Badge>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* How it works */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold">How It Works</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {steps.map(({ n, text }) => (
                <div key={n} className="flex items-start gap-3">
                  <span className="w-7 h-7 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-xs font-black text-white flex-shrink-0 shadow-sm">
                    {n}
                  </span>
                  <p className="text-sm text-muted-foreground leading-relaxed pt-0.5">{text}</p>
                </div>
              ))}
              <div className="mt-2 p-3 rounded-xl bg-primary/10 border border-primary/20">
                <p className="text-xs font-semibold text-primary text-center">Every referral = 50 points! 🎉</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </AppShell>
  );
}
