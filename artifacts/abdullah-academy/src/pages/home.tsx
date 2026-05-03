import { useEffect, useMemo, useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, BookOpen, Mail, MapPin, Phone, Sparkles, Star, Clock, GraduationCap, CheckCircle2, ChevronRight } from "lucide-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import PublicLayout from "@/components/layout/PublicLayout";

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

const courses = [
  { slug: "web-development-bootcamp", title: "Web Development Bootcamp", duration: "6 months", price: "Rs. 25,000", category: "Development" },
  { slug: "data-science-python", title: "Data Science with Python", duration: "4 months", price: "Rs. 20,000", category: "Data" },
  { slug: "ui-ux-design-mastery", title: "UI/UX Design Mastery", duration: "3 months", price: "Rs. 15,000", category: "Design" },
  { slug: "digital-marketing-pro", title: "Digital Marketing Pro", duration: "2 months", price: "Rs. 12,000", category: "Marketing" },
  { slug: "mobile-app-development", title: "Mobile App Development", duration: "5 months", price: "Rs. 22,000", category: "Development" },
  { slug: "ai-machine-learning", title: "AI & Machine Learning", duration: "6 months", price: "Rs. 30,000", category: "AI" },
];

const testimonials = [
  { name: "Ayesha K.", course: "Web Development", text: "AI Academy gave me the confidence and practical skills to land my first dev job within 2 months of graduating." },
  { name: "Hamza R.", course: "Data Science", text: "The instructors are brilliant — real industry people who know exactly what employers look for." },
  { name: "Mariam S.", course: "UI/UX Design", text: "Beautiful platform, structured lessons, and an amazing community. Best investment I've made." },
  { name: "Usman T.", course: "AI & ML", text: "The AI Tutor feature alone is worth it. I could ask questions at midnight and always got clear answers." },
];

const whyUs = [
  { icon: GraduationCap, title: "Expert Faculty", desc: "Industry veterans with 5+ years of professional experience" },
  { icon: BookOpen, title: "Structured Curriculum", desc: "Drip-fed modules built for real understanding, not rote learning" },
  { icon: Sparkles, title: "AI-Powered Tutor", desc: "24/7 personalised help from our built-in AI assistant" },
  { icon: CheckCircle2, title: "Job Placement Support", desc: "95% of graduates find employment within 3 months" },
];

function CountUp({ value, suffix = "" }: { value: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [count, setCount] = useState(0);
  const [started, setStarted] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { setStarted(true); observer.disconnect(); }
    }, { threshold: 0.5 });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!started) return;
    let frame = 0;
    const steps = 35;
    const id = window.setInterval(() => {
      frame += 1;
      setCount(Math.round((value / steps) * frame));
      if (frame >= steps) window.clearInterval(id);
    }, 22);
    return () => window.clearInterval(id);
  }, [started, value]);

  return <span ref={ref}>{count}{suffix}</span>;
}

const categoryColors: Record<string, string> = {
  Development: "text-blue-400 bg-blue-400/10",
  Data: "text-violet-400 bg-violet-400/10",
  Design: "text-pink-400 bg-pink-400/10",
  Marketing: "text-amber-400 bg-amber-400/10",
  AI: "text-emerald-400 bg-emerald-400/10",
};

const stagger = { hidden: {}, show: { transition: { staggerChildren: 0.08 } } };
const fadeUp = { hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0, transition: { duration: 0.4 } } };

interface InstituteInfo { phone: string; email: string; address: string; hours: string; mapEmbed: string; }

export default function HomePage() {
  const [index, setIndex] = useState(0);
  const [info, setInfo] = useState<InstituteInfo | null>(null);

  useEffect(() => {
    const id = window.setInterval(() => setIndex((i) => (i + 1) % testimonials.length), 4000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    fetch(`${BASE}/api/institute-info`)
      .then((r) => r.ok ? r.json() : null)
      .then((d) => d && setInfo(d))
      .catch(() => {});
  }, []);

  return (
    <PublicLayout>
      {/* ── Hero ── */}
      <section className="relative overflow-hidden min-h-[85vh] flex items-center">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,rgba(79,70,229,0.22),transparent_40%),radial-gradient(ellipse_at_bottom_right,rgba(124,58,237,0.16),transparent_40%)]" />
        <div className="absolute inset-0 opacity-[0.25]" style={{ backgroundImage: "linear-gradient(rgba(255,255,255,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.04) 1px, transparent 1px)", backgroundSize: "56px 56px" }} />

        <div className="relative z-10 max-w-7xl mx-auto px-6 py-20 grid lg:grid-cols-2 gap-16 items-center w-full">
          <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.55 }}>
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-primary/30 bg-primary/10 text-primary text-xs font-semibold mb-6 uppercase tracking-widest">
              <Sparkles className="w-3 h-3" />AI-Powered Learning Institute
            </div>
            <h1 className="text-5xl lg:text-7xl font-black leading-[1.05] mb-6">
              Learn Smarter.<br />
              <span className="gradient-text">Grow Faster.</span>
            </h1>
            <p className="text-lg text-muted-foreground max-w-lg mb-8 leading-relaxed">
              A modern, AI-powered institute with expert teachers, live interactive sessions, and a student experience built for the next generation.
            </p>
            <div className="flex gap-3 flex-wrap">
              <Button asChild size="lg" className="h-12 px-6 font-semibold">
                <Link href="/courses"><BookOpen className="w-4 h-4 mr-2" />Explore Courses</Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="h-12 px-6 font-semibold">
                <Link href="/register">Enroll Now <ArrowRight className="w-4 h-4 ml-2" /></Link>
              </Button>
            </div>
            <div className="flex items-center gap-6 mt-10 pt-6 border-t border-white/8">
              {[["500+", "Students"], ["95%", "Job Rate"], ["6+", "Courses"]].map(([v, l]) => (
                <div key={l}>
                  <p className="text-xl font-black text-primary">{v}</p>
                  <p className="text-xs text-muted-foreground">{l}</p>
                </div>
              ))}
            </div>
          </motion.div>

          <motion.div initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.6, delay: 0.1 }}>
            <div className="glass-strong rounded-3xl p-6 border border-white/10 space-y-3">
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm font-semibold">Popular Courses</p>
                <Link href="/courses" className="text-xs text-primary hover:underline flex items-center gap-1">
                  View all <ChevronRight className="w-3 h-3" />
                </Link>
              </div>
              {courses.slice(0, 4).map((course) => (
                <Link href={`/courses/${course.slug}`} key={course.slug}>
                  <div className="flex items-center justify-between p-3 rounded-xl border border-white/8 bg-white/3 hover:bg-white/8 hover:border-primary/20 transition-all duration-150 cursor-pointer">
                    <div className="flex items-center gap-3">
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold ${categoryColors[course.category] ?? "bg-muted text-muted-foreground"}`}>
                        {course.category.slice(0, 2)}
                      </div>
                      <div>
                        <p className="text-sm font-semibold leading-none">{course.title}</p>
                        <p className="text-[10px] text-muted-foreground mt-0.5 flex items-center gap-1">
                          <Clock className="w-3 h-3" />{course.duration}
                        </p>
                      </div>
                    </div>
                    <span className="text-primary font-bold text-sm flex-shrink-0">{course.price}</span>
                  </div>
                </Link>
              ))}
              <Button asChild className="w-full mt-1" variant="outline">
                <Link href="/register">Start Enrolling Today</Link>
              </Button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ── Stats ── */}
      <section className="border-y border-white/8 bg-white/2 py-12 px-6">
        <div className="max-w-5xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8">
          {[
            { value: 500, suffix: "+", label: "Students Trained" },
            { value: 20, suffix: "+", label: "Expert Courses" },
            { value: 15, suffix: "+", label: "Instructors" },
            { value: 95, suffix: "%", label: "Job Placement" },
          ].map(({ value, suffix, label }) => (
            <div key={label} className="text-center">
              <p className="text-3xl font-black text-primary">
                <CountUp value={value} suffix={suffix} />
              </p>
              <p className="text-sm text-muted-foreground mt-1">{label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── Courses grid ── */}
      <section className="max-w-7xl mx-auto px-6 py-20">
        <div className="flex items-end justify-between mb-8">
          <div>
            <h2 className="text-3xl font-black">Popular Courses</h2>
            <p className="text-muted-foreground mt-1">Industry-focused tracks for real-world careers</p>
          </div>
          <Link href="/courses" className="text-sm text-primary hover:underline font-medium flex items-center gap-1">
            All courses <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
        <motion.div variants={stagger} initial="hidden" whileInView="show" viewport={{ once: true }} className="grid md:grid-cols-2 xl:grid-cols-3 gap-5">
          {courses.map((course) => (
            <motion.div key={course.slug} variants={fadeUp}>
              <Card className="card-hover glass border-white/10 h-full">
                <CardContent className="p-6 space-y-4">
                  <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${categoryColors[course.category] ?? ""}`}>
                    <Sparkles className="w-3 h-3" />{course.category}
                  </div>
                  <div>
                    <h3 className="text-lg font-bold">{course.title}</h3>
                    <p className="text-sm text-muted-foreground mt-1">{course.duration}</p>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-xl font-black text-primary">{course.price}</span>
                    <Button asChild size="sm">
                      <Link href={`/courses/${course.slug}`}>View Details</Link>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </motion.div>
      </section>

      {/* ── Why Us ── */}
      <section className="max-w-7xl mx-auto px-6 pb-20">
        <div className="rounded-3xl border border-white/10 bg-white/2 p-10 grid md:grid-cols-2 xl:grid-cols-4 gap-6">
          <div className="xl:col-span-4 mb-2">
            <h2 className="text-3xl font-black">Why Choose AI Academy?</h2>
            <p className="text-muted-foreground mt-1">We go beyond lectures — here's what sets us apart.</p>
          </div>
          {whyUs.map(({ icon: Icon, title, desc }) => (
            <div key={title} className="flex items-start gap-4 p-4 rounded-2xl border border-white/8 bg-white/3 hover:border-primary/20 hover:bg-primary/5 transition-all">
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                <Icon className="w-4.5 h-4.5 text-primary" />
              </div>
              <div>
                <p className="font-semibold text-sm">{title}</p>
                <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">{desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── Testimonials ── */}
      <section className="max-w-7xl mx-auto px-6 pb-20">
        <h2 className="text-3xl font-black mb-8">What Students Say</h2>
        <AnimatePresence mode="wait">
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ duration: 0.35 }}
          >
            <Card className="glass border-white/10">
              <CardContent className="p-8">
                <div className="flex gap-1 mb-5">
                  {[...Array(5)].map((_, i) => <Star key={i} className="w-4 h-4 text-amber-400 fill-amber-400" />)}
                </div>
                <p className="text-xl font-medium leading-relaxed mb-6">"{testimonials[index].text}"</p>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary/30 to-accent/30 flex items-center justify-center text-sm font-bold text-primary">
                    {testimonials[index].name.slice(0, 2)}
                  </div>
                  <div>
                    <p className="font-semibold text-sm">{testimonials[index].name}</p>
                    <p className="text-xs text-muted-foreground">{testimonials[index].course}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </AnimatePresence>
        <div className="flex justify-center gap-2 mt-5">
          {testimonials.map((_, i) => (
            <button
              key={i}
              onClick={() => setIndex(i)}
              className={`w-2 h-2 rounded-full transition-all ${i === index ? "bg-primary w-5" : "bg-white/20 hover:bg-white/40"}`}
            />
          ))}
        </div>
      </section>

      {/* ── Contact section ── */}
      <section className="max-w-7xl mx-auto px-6 pb-20 grid lg:grid-cols-2 gap-8 items-start">
        <Card className="glass border-white/10">
          <CardContent className="p-8 space-y-5">
            <h2 className="text-2xl font-black">Contact Us</h2>
            <p className="text-muted-foreground text-sm">Have questions about admission, fees, or courses? Reach out — we'd love to help.</p>
            <div className="space-y-3">
              <div className="flex items-center gap-3 text-sm">
                <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <Phone className="w-3.5 h-3.5 text-primary" />
                </div>
                <span className="text-muted-foreground">{info?.phone ?? "+92 300 0000000"}</span>
              </div>
              <div className="flex items-center gap-3 text-sm">
                <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <Mail className="w-3.5 h-3.5 text-primary" />
                </div>
                <span className="text-muted-foreground">{info?.email ?? "info@aiacademy.com"}</span>
              </div>
              <div className="flex items-center gap-3 text-sm">
                <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <MapPin className="w-3.5 h-3.5 text-primary" />
                </div>
                <span className="text-muted-foreground">{info?.address ?? "Main Campus, Lahore"}</span>
              </div>
              {info?.hours && (
                <div className="flex items-center gap-3 text-sm">
                  <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <Clock className="w-3.5 h-3.5 text-primary" />
                  </div>
                  <span className="text-muted-foreground">{info.hours}</span>
                </div>
              )}
            </div>
            <div className="flex gap-2 pt-2">
              <Button asChild><Link href="/contact">Send a Message</Link></Button>
              <Button asChild variant="outline"><Link href="/register">Enroll Now</Link></Button>
            </div>
          </CardContent>
        </Card>
        {info?.mapEmbed ? (
          <div className="rounded-2xl overflow-hidden border border-white/10 h-80">
            <iframe title="map" src={info.mapEmbed} className="w-full h-full" allowFullScreen loading="lazy" />
          </div>
        ) : (
          <div className="rounded-2xl overflow-hidden border border-white/10 h-80 bg-muted/10 flex items-center justify-center">
            <div className="text-center">
              <MapPin className="w-12 h-12 text-muted-foreground/20 mx-auto mb-3" />
              <p className="text-sm font-medium">Main Campus, Lahore</p>
              <p className="text-xs text-muted-foreground mt-1">Map embed available via Institute Settings</p>
            </div>
          </div>
        )}
      </section>

      {/* ── CTA Banner ── */}
      <section className="max-w-7xl mx-auto px-6 pb-24">
        <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-primary/15 via-accent/8 to-transparent p-12 text-center">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[700px] h-[350px] bg-primary/8 blur-3xl rounded-full pointer-events-none" />
          <div className="relative">
            <h2 className="text-3xl lg:text-4xl font-black mb-3">Ready to Transform Your Career?</h2>
            <p className="text-muted-foreground mb-8 max-w-xl mx-auto">Join hundreds of successful graduates who started their tech journey at AI Academy.</p>
            <div className="flex gap-3 justify-center flex-wrap">
              <Button asChild size="lg" className="h-12 px-8 font-semibold">
                <Link href="/register">Get Started Today <ArrowRight className="w-4 h-4 ml-2" /></Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="h-12 px-8">
                <Link href="/courses">Browse All Courses</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
