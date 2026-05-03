import { useEffect, useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowRight, BookOpen, Mail, MapPin, Phone, Sparkles, Star, Clock,
  GraduationCap, CheckCircle2, Globe, BadgeCheck, Layers, MonitorSmartphone,
} from "lucide-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import PublicLayout from "@/components/layout/PublicLayout";
import { ALL_COURSES } from "@/pages/courses";

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

const FEATURED_SLUGS = ["motor-bike-repairing", "health-safety-environment", "domestic-electrician"];

const STATIC_FEATURED = ALL_COURSES.filter((c) => FEATURED_SLUGS.includes(c.slug));

const heroHighlights = [
  { icon: Globe, title: "150+ Startups", desc: "Launched globally" },
  { icon: BadgeCheck, title: "Cisco Recognized", desc: "Trusted by global tech giants" },
  { icon: Layers, title: "Affordable", desc: "Education for all" },
  { icon: MonitorSmartphone, title: "Practical Skills", desc: "Job-ready training" },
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

const stagger = { hidden: {}, show: { transition: { staggerChildren: 0.08 } } };
const fadeUp = { hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0, transition: { duration: 0.4 } } };

interface InstituteInfo { phone: string; email: string; address: string; hours: string; mapEmbed: string; }

type ApiCourse = {
  slug: string; title: string; duration: string; price: number | string;
  category: string; description?: string; desc?: string;
  thumbnailGrad: string; thumbnailIcon: string; admissionOpen: boolean; badge?: string | null;
};

export default function HomePage() {
  const [index, setIndex] = useState(0);
  const [info, setInfo] = useState<InstituteInfo | null>(null);
  const [featured, setFeatured] = useState(STATIC_FEATURED);
  const [totalCourses, setTotalCourses] = useState(ALL_COURSES.length);

  useEffect(() => {
    const id = window.setInterval(() => setIndex((i) => (i + 1) % testimonials.length), 4000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    fetch(`${BASE}/api/institute-info`)
      .then((r) => r.ok ? r.json() : null)
      .then((d) => d && setInfo(d))
      .catch(() => {});

    fetch(`${BASE}/api/website/courses`)
      .then((r) => r.ok ? r.json() : Promise.reject())
      .then((data: ApiCourse[]) => {
        if (!Array.isArray(data) || data.length === 0) return;
        setTotalCourses(data.length);
        const feat = data.filter((c) => FEATURED_SLUGS.includes(c.slug));
        if (feat.length > 0) {
          setFeatured(feat.map((c) => ({
            slug: c.slug,
            title: c.title,
            duration: c.duration,
            price: typeof c.price === "number" ? `Rs. ${c.price.toLocaleString()}` : String(c.price),
            category: c.category,
            desc: c.desc ?? c.description ?? "",
            badge: c.badge ?? null,
            thumbnailGrad: c.thumbnailGrad,
            thumbnailIcon: c.thumbnailIcon,
            admissionOpen: c.admissionOpen,
          })));
        }
      })
      .catch(() => {});
  }, []);

  return (
    <PublicLayout>
      {/* ── Hero ── */}
      <section className="relative overflow-hidden min-h-[88vh] flex items-center">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,rgba(79,70,229,0.22),transparent_40%),radial-gradient(ellipse_at_bottom_right,rgba(124,58,237,0.16),transparent_40%)]" />
        <div className="absolute inset-0 opacity-[0.25]" style={{ backgroundImage: "linear-gradient(rgba(255,255,255,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.04) 1px, transparent 1px)", backgroundSize: "56px 56px" }} />

        <div className="relative z-10 max-w-7xl mx-auto px-6 py-16 w-full">
          <div className="grid lg:grid-cols-2 gap-14 items-center">
            <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.55 }}>
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-primary/30 bg-primary/10 text-primary text-xs font-semibold mb-6 uppercase tracking-widest">
                <Sparkles className="w-3 h-3" /> Why Choose AI Academy?
              </div>
              <h1 className="text-5xl lg:text-[4.25rem] font-black leading-[1.04] mb-6">
                Empowering You with<br />
                <span className="gradient-text">World-Class IT Training</span><br />
                & Proven Success
              </h1>
              <p className="text-lg text-muted-foreground max-w-lg mb-8 leading-relaxed">
                Learn from expert instructors, build real projects, and launch your career with modern hands-on courses designed for today's job market.
              </p>
              <div className="grid sm:grid-cols-2 gap-3 mb-8">
                {heroHighlights.map(({ icon: Icon, title, desc }) => (
                  <div key={title} className="flex items-start gap-3 p-4 rounded-2xl border border-white/8 bg-white/3">
                    <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                      <Icon className="w-4 h-4 text-primary" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold">{title}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">{desc}</p>
                    </div>
                  </div>
                ))}
              </div>
              <div className="flex gap-3 flex-wrap">
                <Button asChild size="lg" className="h-12 px-6 font-semibold">
                  <Link href="/courses"><BookOpen className="w-4 h-4 mr-2" />Browse Courses</Link>
                </Button>
                <Button asChild size="lg" variant="outline" className="h-12 px-6 font-semibold">
                  <Link href="/register">Admissions Open <ArrowRight className="w-4 h-4 ml-2" /></Link>
                </Button>
              </div>
            </motion.div>

            <motion.div initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.6, delay: 0.1 }}>
              <div className="glass-strong rounded-3xl p-5 border border-white/10">
                <div className="grid grid-cols-2 gap-3">
                  {[
                    ["Affordable & Accessible", "Education for All"],
                    ["150+ Startups", "Launched Globally"],
                    ["Recognized by Cisco", "& Global Tech Giants"],
                    ["Pakistan's Largest IT", "Training Provider"],
                  ].map(([title, desc]) => (
                    <div key={title} className="rounded-2xl border border-white/8 bg-white/3 p-4 text-center">
                      <p className="text-xs font-semibold leading-tight">{title}</p>
                      <p className="text-[10px] text-muted-foreground mt-1">{desc}</p>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          </div>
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
              <p className="text-3xl font-black text-primary"><CountUp value={value} suffix={suffix} /></p>
              <p className="text-sm text-muted-foreground mt-1">{label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── Browse Top Courses ── */}
      <section className="max-w-7xl mx-auto px-6 py-20">
        <div className="text-center mb-10">
          <h2 className="text-4xl font-black mb-2">
            Browse Our <span className="gradient-text">Top Courses</span>
          </h2>
          <p className="text-muted-foreground">Hands-on tracks covering development, design, networking, and vocational skills</p>
        </div>

        {/* Category pill tabs */}
        <div className="flex gap-2 flex-wrap justify-center mb-10">
          {["Admissions Open", "Development", "Designing", "Networking", "Vocational Training Courses"].map((chip, i) => (
            <Link key={chip} href="/courses">
              <span className={`px-5 py-2 rounded-full text-sm font-medium border cursor-pointer transition-all ${i === 0 ? "bg-primary text-white border-primary" : "border-white/10 bg-white/3 text-muted-foreground hover:border-primary/30 hover:text-foreground"}`}>
                {chip}
              </span>
            </Link>
          ))}
        </div>

        {/* Vocational featured courses (from reference) */}
        <motion.div variants={stagger} initial="hidden" whileInView="show" viewport={{ once: true }} className="grid md:grid-cols-2 xl:grid-cols-3 gap-5 mb-8">
          {featured.map((course) => (
            <motion.div key={course.slug} variants={fadeUp}>
              <Card className="card-hover glass border-white/10 h-full flex flex-col overflow-hidden">
                {/* Thumbnail */}
                <div className={`relative h-44 bg-gradient-to-br ${course.thumbnailGrad} flex items-center justify-center overflow-hidden`}>
                  <span className="text-6xl select-none">{course.thumbnailIcon}</span>
                  {course.admissionOpen && (
                    <div className="absolute top-3 right-0 bg-red-500 text-white text-[10px] font-black px-3 py-1 shadow-lg flex items-center gap-1 rounded-l-full">
                      <BadgeCheck className="w-3 h-3" /> ADMISSION OPEN
                    </div>
                  )}
                </div>
                <CardContent className="p-5 flex flex-col flex-1 space-y-3">
                  <div>
                    <h3 className="text-base font-bold leading-tight mb-1">{course.title}</h3>
                    <p className="text-xs text-muted-foreground leading-relaxed line-clamp-2">{course.desc}</p>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <Clock className="w-3.5 h-3.5 text-primary" />
                    Duration: <span className="font-semibold text-foreground">{course.duration}</span>
                  </div>
                  <div className="flex gap-2 mt-auto pt-1">
                    <Button asChild className="flex-1 h-9 text-sm">
                      <Link href="/register">Enroll Now</Link>
                    </Button>
                    <Button asChild variant="outline" className="h-9 px-4 text-xs">
                      <Link href={`/courses/${course.slug}`}>Details</Link>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </motion.div>

        <div className="text-center">
          <Button asChild size="lg" variant="outline" className="font-semibold">
            <Link href="/courses">View All {totalCourses} Courses <ArrowRight className="w-4 h-4 ml-2" /></Link>
          </Button>
        </div>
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
                <Icon className="w-4 h-4 text-primary" />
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
          <motion.div key={index} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }} transition={{ duration: 0.35 }}>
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
            <button key={i} onClick={() => setIndex(i)} className={`w-2 h-2 rounded-full transition-all ${i === index ? "bg-primary w-5" : "bg-white/20 hover:bg-white/40"}`} />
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
                <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0"><Phone className="w-3.5 h-3.5 text-primary" /></div>
                <span className="text-muted-foreground">{info?.phone ?? "+92 300 0000000"}</span>
              </div>
              <div className="flex items-center gap-3 text-sm">
                <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0"><Mail className="w-3.5 h-3.5 text-primary" /></div>
                <span className="text-muted-foreground">{info?.email ?? "info@aiacademy.com"}</span>
              </div>
              <div className="flex items-center gap-3 text-sm">
                <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0"><MapPin className="w-3.5 h-3.5 text-primary" /></div>
                <span className="text-muted-foreground">{info?.address ?? "Main Campus, Lahore"}</span>
              </div>
              {info?.hours && (
                <div className="flex items-center gap-3 text-sm">
                  <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0"><Clock className="w-3.5 h-3.5 text-primary" /></div>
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
