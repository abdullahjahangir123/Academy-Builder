import { useEffect, useState } from "react";
import { Copy, Check, Users, Gift, Zap, TrendingUp, Share2 } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

interface ReferralData {
  referral_code: string;
  total_referrals: number;
  points_earned: number;
  referred_users: Array<{ name: string; joined_at: string; points_awarded: number }>;
}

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

  const copyCode = async () => {
    const code = data?.referral_code ?? user?.referralCode ?? "";
    await navigator.clipboard.writeText(code);
    setCopied(true);
    toast({ title: "Referral code copied!" });
    setTimeout(() => setCopied(false), 2000);
  };

  const shareLink = async () => {
    const code = data?.referral_code ?? user?.referralCode ?? "";
    const text = `Join me on Abdullah Academy! Use code: ${code}`;
    if (navigator.share) {
      await navigator.share({ title: "Abdullah Academy", text });
    } else {
      await navigator.clipboard.writeText(text);
      toast({ title: "Share text copied!" });
    }
  };

  const referralCode = data?.referral_code ?? user?.referralCode ?? "—";

  return (
    <AppShell>
      <div className="p-6 space-y-6">
        <div>
          <h1 className="text-2xl font-bold">Referral Program</h1>
          <p className="text-muted-foreground text-sm mt-1">Earn points for every friend you invite</p>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          <div className="xl:col-span-2 space-y-4">
            <Card className="border-primary/30 bg-gradient-to-br from-primary/10 to-accent/5">
              <CardContent className="p-6 space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-primary/20 flex items-center justify-center">
                    <Gift className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <h2 className="font-bold text-lg">Your Referral Code</h2>
                    <p className="text-sm text-muted-foreground">Share and earn 50 points per referral</p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <div className="flex-1 px-4 py-3 rounded-lg bg-background border border-border font-mono text-xl font-bold tracking-widest text-center text-primary">
                    {referralCode}
                  </div>
                  <Button variant="outline" size="icon" className="h-12 w-12" onClick={copyCode}>
                    {copied ? <Check className="w-5 h-5 text-chart-3" /> : <Copy className="w-5 h-5" />}
                  </Button>
                </div>

                <Button className="w-full" onClick={shareLink}>
                  <Share2 className="w-4 h-4 mr-2" />Share Invitation
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader><CardTitle className="flex items-center gap-2 text-base"><Users className="w-4 h-4 text-accent" />Invited Friends</CardTitle></CardHeader>
              <CardContent>
                {loading ? (
                  <div className="space-y-3">{[1,2,3].map((i) => <div key={i} className="h-12 bg-muted/30 rounded animate-pulse" />)}</div>
                ) : (data?.referred_users ?? []).length === 0 ? (
                  <div className="text-center py-8">
                    <Users className="w-10 h-10 text-muted-foreground mx-auto mb-2" />
                    <p className="text-sm text-muted-foreground">No referrals yet. Start sharing your code!</p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {(data?.referred_users ?? []).map((r, i) => (
                      <div key={i} className="flex items-center gap-3 p-3 rounded-lg border border-border hover:bg-muted/30 transition-colors">
                        <div className="w-8 h-8 rounded-full bg-chart-3/20 flex items-center justify-center text-xs font-bold text-chart-3 uppercase">{r.name.slice(0, 2)}</div>
                        <div className="flex-1">
                          <p className="text-sm font-medium">{r.name}</p>
                          <p className="text-xs text-muted-foreground">{new Date(r.joined_at).toLocaleDateString()}</p>
                        </div>
                        <Badge variant="outline" className="text-xs text-chart-3 border-chart-3/30">+{r.points_awarded} pts</Badge>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          <div className="space-y-4">
            <Card>
              <CardContent className="p-5 space-y-4">
                <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/30">
                  <div className="w-10 h-10 rounded-xl bg-accent/10 flex items-center justify-center"><Zap className="w-5 h-5 text-accent" /></div>
                  <div>
                    <p className="text-xs text-muted-foreground">Total Referrals</p>
                    <p className="text-2xl font-bold text-accent">{loading ? "—" : data?.total_referrals ?? 0}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/30">
                  <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center"><TrendingUp className="w-5 h-5 text-primary" /></div>
                  <div>
                    <p className="text-xs text-muted-foreground">Points Earned</p>
                    <p className="text-2xl font-bold text-primary">{loading ? "—" : data?.points_earned ?? 0}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader><CardTitle className="text-sm">How It Works</CardTitle></CardHeader>
              <CardContent className="space-y-3">
                {[
                  { step: "1", text: "Share your unique referral code with friends" },
                  { step: "2", text: "Friends sign up using your code" },
                  { step: "3", text: "You earn 50 points per successful referral" },
                  { step: "4", text: "Climb the leaderboard and unlock achievements!" },
                ].map(({ step, text }) => (
                  <div key={step} className="flex items-start gap-3">
                    <span className="w-6 h-6 rounded-full bg-primary flex items-center justify-center text-xs font-bold text-primary-foreground flex-shrink-0">{step}</span>
                    <p className="text-sm text-muted-foreground">{text}</p>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
