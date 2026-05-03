import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { GraduationCap, Target, Users, Star, Zap, Shield, BookOpen, Award, TrendingUp, Heart } from "lucide-react";
import { Link } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import PublicLayout from "@/components/layout/PublicLayout";

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

const values = [
  {
    icon: Target,
    title: "Our Mission",
    desc: "To make quality, industry-relevant education accessible to every learner — no matter where they are.",
    color: "text-blue-400",
    bg: "bg-blue-400/10",
  },
  {
    icon: Users,
    title: "Our Community",
    desc: "A growing network of 500+ students, 15+ expert instructors, and a supportive alumni community.",
    color: "text-violet-400",
    bg: "bg-violet-400/10",
  },
  {
    icon: Shield,
    title: "Our Promise",
    desc: "Hands-on learning with real projects, live mentorship, and job placement support for every graduate.",
    color: "text-emerald-400",
    bg: "bg-emerald-400/10",
  },
];

const team = [
  { name: "Dr. Ahmed Raza", role: "Founder & CEO", initials: "AR", from: "from-blue-500/30", text: "text-blue-300" },
  { name: "Sarah Khan", role: "Head of Curriculum", initials: "SK", from: "from-violet-500/30", text: "text-violet-300" },
  { name: "Omar Farooq", role: "Lead Instructor — AI/ML", initials: "OF", from: "from-emerald-500/30", text: "text-emerald-300" },
  { name: "Fatima Malik", role: "Student Success Lead", initials: "FM", from: "from-amber-500/30", text: "text-amber-300" },
];

const milestones = [
  { year: "2020", event: "AI Academy founded with 20 students and 2 courses." },
  { year: "2021", event: "Launched live online classes and the gamified LMS platform." },
  { year: "2022", event: "Crossed 200 students; added Data Science and UI/UX tracks." },
  { year: "2023", event: "95% job placement rate; partnerships with 10 tech companies." },
  { year: "2024", event: "500+ graduates; introduced AI Tutor and referral rewards system." },
];

const features = [
  { icon: BookOpen, label: "Structured Curriculum", desc: "Drip-fed modules designed for practical mastery" },
  { icon: Zap, label: "Live Sessions", desc: "Real-time classes with Jitsi Meet integration" },
  { icon: Award, label: "Certifications", desc: "Industry-recognised diplomas upon completion" },
  { icon: TrendingUp, label: "Gamified Learning", desc: "Points, badges, and leaderboard to stay motivated" },
  { icon: Heart, label: "Student Support", desc: "Dedicated support from enrollment to placement" },
  { icon: Star, label: "Expert Faculty", desc: "Teachers with 5+ years of industry experience each" },
];

const stagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08 } },
};
const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.4 } },
};

const DEFAULT_STATS: [string, string][] = [
  ["500+", "Students Trained"],
  ["10+", "Courses"],
  ["95%", "Job Placement"],
  ["15+", "Expert Teachers"],
];

const DEFAULT_HERO = {
  tagline: "About AI Academy",
  heading: "Education Reimagined",
  subheading: "We are a modern, AI-powered learning institute built for the next generation of tech professionals. Everything we do — from curriculum design to live classes — is built around your success.",
};

export default function AboutPage() {
  const [hero, setHero] = useState(DEFAULT_HERO);
  const [stats, setStats] = useState<[string, string][]>(DEFAULT_STATS);

  useEffect(() => {
    fetch(`${BASE}/api/website/content/about`)
      .then((r) => r.ok ? r.json() : Promise.reject())
      .then((data) => {
        if (data?.value) {
          const v = data.value;
          if (v.tagline || v.heading || v.subheading) {
            setHero({
              tagline: v.tagline || DEFAULT_HERO.tagline,
              heading: v.heading || DEFAULT_HERO.heading,
              subheading: v.subheading || DEFAULT_HERO.subheading,
            });
          }
          if (Array.isArray(v.stats) && v.stats.length > 0) {
            setStats(v.stats.map((s: { value: string; label: string }) => [s.value, s.label] as [string, string]));
          }
        }
      })
      .catch(() => {});
  }, []);

  return (
    <PublicLayout>
      {/* Hero */}
      <section className="relative overflow-hidden py-24 px-6">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(79,70,229,0.18),transparent_40%)]" />
        <div className="absolute inset-0 opacity-20" style={{ backgroundImage: "linear-gradient(rgba(255,255,255,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.04) 1px, transparent 1px)", backgroundSize: "56px 56px" }} />
        <div className="relative max-w-4xl mx-auto text-center">
          <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.5 }}>
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-primary/30 bg-primary/10 text-primary text-xs font-semibold mb-6 uppercase tracking-widest">
              <GraduationCap className="w-3.5 h-3.5" />
              {hero.tagline}
            </div>
            <h1 className="text-5xl lg:text-7xl font-black leading-tight mb-6">
              {hero.heading.includes("Reimagined") ? (
                <>Education <span className="gradient-text">Reimagined</span></>
              ) : (
                <span className="gradient-text">{hero.heading}</span>
              )}
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed mb-8">
              {hero.subheading}
            </p>
            <div className="flex gap-3 justify-center flex-wrap">
              <Button asChild size="lg"><Link href="/courses">Explore Courses</Link></Button>
              <Button asChild size="lg" variant="outline"><Link href="/contact">Get in Touch</Link></Button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Stats bar */}
      <section className="border-y border-white/8 bg-white/2 py-10 px-6">
        <div className="max-w-5xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8">
          {stats.map(([num, label]) => (
            <div key={label} className="text-center">
              <p className="text-3xl font-black text-primary">{num}</p>
              <p className="text-sm text-muted-foreground mt-1">{label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Values */}
      <section className="max-w-7xl mx-auto px-6 py-20">
        <h2 className="text-3xl font-black mb-2">What Drives Us</h2>
        <p className="text-muted-foreground mb-10">Our core principles guide every decision we make.</p>
        <motion.div variants={stagger} initial="hidden" whileInView="show" viewport={{ once: true }} className="grid md:grid-cols-3 gap-5">
          {values.map((v) => (
            <motion.div key={v.title} variants={fadeUp}>
              <Card className="glass border-white/10 h-full card-hover">
                <CardContent className="p-6">
                  <div className={`w-11 h-11 rounded-xl flex items-center justify-center mb-4 ${v.bg}`}>
                    <v.icon className={`w-5 h-5 ${v.color}`} />
                  </div>
                  <h3 className="text-lg font-bold mb-2">{v.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{v.desc}</p>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </motion.div>
      </section>

      {/* Features grid */}
      <section className="max-w-7xl mx-auto px-6 pb-20">
        <h2 className="text-3xl font-black mb-2">What We Offer</h2>
        <p className="text-muted-foreground mb-10">Everything you need to learn, grow, and succeed.</p>
        <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {features.map(({ icon: Icon, label, desc }) => (
            <div key={label} className="flex items-start gap-4 p-5 rounded-2xl border border-white/8 bg-white/2 hover:border-primary/20 hover:bg-primary/5 transition-all duration-200">
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                <Icon className="w-4.5 h-4.5 text-primary" />
              </div>
              <div>
                <p className="font-semibold text-sm">{label}</p>
                <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">{desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Timeline */}
      <section className="max-w-4xl mx-auto px-6 pb-20">
        <h2 className="text-3xl font-black mb-10">Our Journey</h2>
        <div className="relative pl-6 border-l border-white/10 space-y-8">
          {milestones.map((m) => (
            <div key={m.year} className="relative">
              <div className="absolute -left-[25px] w-4 h-4 rounded-full border-2 border-primary bg-background" />
              <p className="text-xs font-bold text-primary uppercase tracking-widest mb-1">{m.year}</p>
              <p className="text-sm text-muted-foreground leading-relaxed">{m.event}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Team */}
      <section className="max-w-7xl mx-auto px-6 pb-20">
        <h2 className="text-3xl font-black mb-2">Meet the Team</h2>
        <p className="text-muted-foreground mb-10">The people behind your learning experience.</p>
        <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-5">
          {team.map((t) => (
            <Card key={t.name} className="glass border-white/10 card-hover text-center">
              <CardContent className="p-6">
                <div className={`w-16 h-16 rounded-full bg-gradient-to-br ${t.from} to-transparent border border-white/10 flex items-center justify-center mx-auto mb-4`}>
                  <span className={`text-xl font-black ${t.text}`}>{t.initials}</span>
                </div>
                <p className="font-semibold">{t.name}</p>
                <p className="text-xs text-muted-foreground mt-1">{t.role}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-7xl mx-auto px-6 pb-24">
        <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-primary/10 via-accent/5 to-transparent p-12 text-center">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-primary/5 blur-3xl rounded-full" />
          <div className="relative">
            <h2 className="text-3xl font-black mb-4">Ready to start learning?</h2>
            <p className="text-muted-foreground mb-8 max-w-lg mx-auto">Join AI Academy today and take the first step toward a rewarding career in tech.</p>
            <div className="flex gap-3 justify-center flex-wrap">
              <Button asChild size="lg"><Link href="/register">Enroll Now</Link></Button>
              <Button asChild size="lg" variant="outline"><Link href="/courses">Browse Courses</Link></Button>
            </div>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
