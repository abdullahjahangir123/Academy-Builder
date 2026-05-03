import { useState } from "react";
import { Eye, EyeOff, Loader2, GraduationCap, BookOpen, Users, Award, ChevronRight, ArrowRight } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

const features = [
  { icon: BookOpen, title: "Structured Learning Paths", desc: "Drip-fed curriculum designed for deep understanding" },
  { icon: Users, title: "Live Interactive Sessions", desc: "Real-time classes with Jitsi Meet integration" },
  { icon: Award, title: "Gamified Progress", desc: "Earn points, climb leaderboards, unlock achievements" },
];

const demoAccounts = [
  { label: "Super Admin", email: "admin@abdullah.academy", password: "admin123", color: "from-blue-600 to-blue-700", role: "admin" as const },
  { label: "Room Admin", email: "sarah@abdullah.academy", password: "admin123", color: "from-violet-600 to-violet-700", role: "room_admin" as const },
  { label: "Student", email: "aisha@student.com", password: "student123", color: "from-emerald-600 to-emerald-700", role: "student" as const },
];

type Tab = "login" | "register";

export default function LoginPage() {
  const [tab, setTab] = useState<Tab>("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [referralCode, setReferralCode] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const { toast } = useToast();

  const doLogin = async (loginEmail: string, loginPassword: string) => {
    setLoading(true);
    try {
      const res = await fetch(`${BASE}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: loginEmail, password: loginPassword }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Login failed");
      login(data.token, data.user);
    } catch (err: unknown) {
      toast({ title: "Login failed", description: err instanceof Error ? err.message : "Invalid credentials", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    await doLogin(email, password);
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) { toast({ title: "Name required", variant: "destructive" }); return; }
    setLoading(true);
    try {
      const res = await fetch(`${BASE}/api/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password, referralCode: referralCode || undefined }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Registration failed");
      if (data.token) {
        login(data.token, data.user);
      } else {
        toast({ title: "Registration successful!", description: "Please sign in with your new account." });
        setTab("login");
      }
    } catch (err: unknown) {
      toast({ title: "Registration failed", description: err instanceof Error ? err.message : "Please try again", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = async (role: "admin" | "room_admin" | "student") => {
    const acc = demoAccounts.find((d) => d.role === role)!;
    setEmail(acc.email);
    setPassword(acc.password);
    setTab("login");
    await doLogin(acc.email, acc.password);
  };

  return (
    <div className="min-h-screen flex bg-background">
      {/* Left panel */}
      <div className="hidden lg:flex lg:w-[52%] xl:w-[55%] flex-col relative overflow-hidden bg-[#050A14]">
        <div className="absolute inset-0">
          <div className="absolute top-[-20%] left-[-10%] w-[600px] h-[600px] rounded-full bg-primary/10 blur-[100px]" />
          <div className="absolute bottom-[-10%] right-[-10%] w-[500px] h-[500px] rounded-full bg-accent/10 blur-[100px]" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] h-[300px] rounded-full bg-primary/5 blur-[80px]" />
          {/* Grid */}
          <div className="absolute inset-0 opacity-[0.03]" style={{ backgroundImage: "linear-gradient(hsl(var(--primary)) 1px, transparent 1px), linear-gradient(90deg, hsl(var(--primary)) 1px, transparent 1px)", backgroundSize: "60px 60px" }} />
        </div>

        <div className="relative z-10 flex flex-col h-full p-10 xl:p-14">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center glow-primary">
              <GraduationCap className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold text-white tracking-tight">Abdullah Academy</span>
          </div>

          {/* Hero */}
          <div className="flex-1 flex flex-col justify-center mt-16">
            <div className="space-y-1 mb-6">
              <p className="text-sm font-semibold text-primary uppercase tracking-widest">Learning Management System</p>
            </div>
            <h1 className="text-4xl xl:text-5xl font-black text-white leading-tight mb-6">
              Education{" "}
              <span className="gradient-text">Reimagined</span>{" "}
              for the Modern Learner
            </h1>
            <p className="text-base text-white/50 leading-relaxed max-w-md mb-12">
              A comprehensive platform connecting teachers, students, and administrators in structured, gamified learning rooms.
            </p>

            <div className="space-y-5">
              {features.map(({ icon: Icon, title, desc }) => (
                <div key={title} className="flex items-start gap-4 group">
                  <div className="w-10 h-10 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center flex-shrink-0 group-hover:bg-primary/20 group-hover:border-primary/30 transition-all duration-200">
                    <Icon className="w-4.5 h-4.5 text-white/60 group-hover:text-primary transition-colors" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-white/90">{title}</p>
                    <p className="text-xs text-white/40 mt-0.5 leading-relaxed">{desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Demo accounts */}
          <div className="mt-10">
            <p className="text-xs font-semibold text-white/30 uppercase tracking-widest mb-3">Quick Demo Access</p>
            <div className="flex gap-2">
              {demoAccounts.map((acc) => (
                <button
                  key={acc.role}
                  onClick={() => fillDemo(acc.role)}
                  className={cn(
                    "flex-1 py-2.5 rounded-lg text-xs font-semibold text-white transition-all duration-200",
                    "bg-gradient-to-b opacity-70 hover:opacity-100 hover:scale-[1.02]",
                    acc.color
                  )}
                >
                  {acc.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Right panel — form */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-8 lg:p-12">
        <div className="w-full max-w-sm fade-in-up">
          {/* Mobile logo */}
          <div className="flex items-center gap-2.5 mb-8 lg:hidden">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-accent flex items-center justify-center">
              <GraduationCap className="w-4 h-4 text-white" />
            </div>
            <span className="text-lg font-bold">Abdullah Academy</span>
          </div>

          {/* Tab switcher */}
          <div className="flex rounded-xl p-1 bg-muted mb-8">
            {(["login", "register"] as Tab[]).map((t) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={cn(
                  "flex-1 py-2 text-sm font-medium rounded-lg transition-all duration-200 capitalize",
                  tab === t ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
                )}
              >
                {t === "login" ? "Sign In" : "Register"}
              </button>
            ))}
          </div>

          {tab === "login" ? (
            <div className="scale-in">
              <div className="mb-6">
                <h2 className="text-2xl font-bold">Welcome back</h2>
                <p className="text-sm text-muted-foreground mt-1">Sign in to your learning portal</p>
              </div>

              <form onSubmit={handleLogin} className="space-y-4">
                <div className="space-y-1.5">
                  <Label htmlFor="email" className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Email</Label>
                  <Input id="email" type="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} required autoFocus className="h-11" />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="password" className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Password</Label>
                  <div className="relative">
                    <Input id="password" type={showPassword ? "text" : "password"} placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} required autoComplete="current-password" className="h-11 pr-11" />
                    <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors">
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
                <Button type="submit" className="w-full h-11 font-semibold" disabled={loading}>
                  {loading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <ArrowRight className="w-4 h-4 mr-2" />}
                  {loading ? "Signing in…" : "Sign In"}
                </Button>
              </form>

              <div className="mt-6">
                <div className="relative">
                  <div className="absolute inset-0 flex items-center"><span className="w-full border-t border-border" /></div>
                  <div className="relative flex justify-center text-xs"><span className="bg-background px-3 text-muted-foreground">Quick Access</span></div>
                </div>
                <div className="grid grid-cols-3 gap-2 mt-4">
                  {demoAccounts.map((acc) => (
                    <button key={acc.role} onClick={() => fillDemo(acc.role)} className="flex flex-col items-center gap-1 p-2.5 rounded-lg border border-border hover:border-primary/40 hover:bg-primary/5 transition-all text-xs font-medium group">
                      <div className={cn("w-6 h-6 rounded-md bg-gradient-to-br flex items-center justify-center text-white text-[10px] font-bold", acc.color)}>{acc.label[0]}</div>
                      <span className="text-muted-foreground group-hover:text-foreground transition-colors">{acc.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <p className="mt-6 text-center text-xs text-muted-foreground">
                New to Abdullah Academy?{" "}
                <button onClick={() => setTab("register")} className="text-primary hover:underline font-medium">Create an account</button>
              </p>
            </div>
          ) : (
            <div className="scale-in">
              <div className="mb-6">
                <h2 className="text-2xl font-bold">Create account</h2>
                <p className="text-sm text-muted-foreground mt-1">Join Abdullah Academy today</p>
              </div>

              <form onSubmit={handleRegister} className="space-y-4">
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Full Name</Label>
                  <Input placeholder="e.g. Aisha Rahman" value={name} onChange={(e) => setName(e.target.value)} required className="h-11" />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Email</Label>
                  <Input type="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} required className="h-11" />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Password</Label>
                  <div className="relative">
                    <Input type={showPassword ? "text" : "password"} placeholder="Min. 8 characters" value={password} onChange={(e) => setPassword(e.target.value)} required autoComplete="new-password" className="h-11 pr-11" />
                    <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors">
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Referral Code <span className="text-muted-foreground/50 normal-case font-normal">(optional)</span></Label>
                  <Input placeholder="e.g. AISHA01" value={referralCode} onChange={(e) => setReferralCode(e.target.value.toUpperCase())} className="h-11" />
                </div>
                <Button type="submit" className="w-full h-11 font-semibold" disabled={loading}>
                  {loading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <ChevronRight className="w-4 h-4 mr-2" />}
                  {loading ? "Creating account…" : "Create Account"}
                </Button>
              </form>

              <p className="mt-6 text-center text-xs text-muted-foreground">
                Already have an account?{" "}
                <button onClick={() => setTab("login")} className="text-primary hover:underline font-medium">Sign in</button>
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
