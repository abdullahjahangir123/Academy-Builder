import { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence, useInView } from "framer-motion";
import { ArrowRight, BookOpen, GraduationCap, Mail, MapPin, Phone, Sparkles, Star } from "lucide-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

const courses = [
  { title: "Web Development Bootcamp", duration: "6 months", price: "Rs. 25,000" },
  { title: "Data Science with Python", duration: "4 months", price: "Rs. 20,000" },
  { title: "UI/UX Design Mastery", duration: "3 months", price: "Rs. 15,000" },
  { title: "Digital Marketing Pro", duration: "2 months", price: "Rs. 12,000" },
  { title: "Mobile App Development", duration: "5 months", price: "Rs. 22,000" },
  { title: "AI & Machine Learning", duration: "6 months", price: "Rs. 30,000" },
];

const testimonials = [
  { name: "Ayesha", text: "AI Academy gave me confidence and practical skills." },
  { name: "Hamza", text: "The instructors are excellent and very supportive." },
  { name: "Mariam", text: "Beautiful platform and easy to use for learning." },
  { name: "Usman", text: "The courses are detailed and industry-focused." },
];

function CountUp({ value, suffix = "" }: { value: number; suffix?: string }) {
  const ref = useMemo(() => ({ current: null as HTMLSpanElement | null }), []);
  const inView = useInView(ref as never, { once: true });
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!inView) return;
    let frame = 0;
    const steps = 30;
    const id = window.setInterval(() => {
      frame += 1;
      setCount(Math.round((value / steps) * frame));
      if (frame >= steps) window.clearInterval(id);
    }, 24);
    return () => window.clearInterval(id);
  }, [inView, value]);

  return <span ref={ref}>{count}{suffix}</span>;
}

export default function HomePage() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => setIndex((i) => (i + 1) % testimonials.length), 3500);
    return () => window.clearInterval(id);
  }, []);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <section className="relative min-h-screen overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(79,70,229,0.22),transparent_30%),radial-gradient(circle_at_bottom_right,rgba(124,58,237,0.18),transparent_35%)]" />
        <div className="absolute inset-0 opacity-30" style={{ backgroundImage: "linear-gradient(rgba(255,255,255,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.04) 1px, transparent 1px)", backgroundSize: "56px 56px" }} />
        <div className="relative z-10 max-w-7xl mx-auto px-6 py-8">
          <header className="flex items-center justify-between mb-16">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-lg shadow-primary/20">
                <GraduationCap className="w-5 h-5 text-white" />
              </div>
              <div>
                <p className="font-bold text-lg">AI Academy</p>
                <p className="text-xs text-muted-foreground">Learn Smarter. Grow Faster.</p>
              </div>
            </div>
            <div className="flex gap-2">
              <Button asChild variant="outline"><Link href="/login">Login</Link></Button>
              <Button asChild><Link href="/register">Enroll Now</Link></Button>
            </div>
          </header>

          <div className="grid lg:grid-cols-2 gap-12 items-center min-h-[65vh]">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
              <p className="text-sm uppercase tracking-[0.4em] text-primary mb-4">Institute Website</p>
              <h1 className="text-5xl lg:text-7xl font-black leading-tight mb-6">Learn Smarter. <span className="gradient-text">Grow Faster.</span></h1>
              <p className="text-lg text-muted-foreground max-w-xl mb-8">A modern AI-powered learning institute with courses, expert teachers, live support, and a beautiful student experience.</p>
              <div className="flex gap-3 flex-wrap">
                <Button asChild size="lg"><a href="#courses"><BookOpen className="w-4 h-4 mr-2" />Explore Courses</a></Button>
                <Button asChild size="lg" variant="outline"><Link href="/register">Enroll Now <ArrowRight className="w-4 h-4 ml-2" /></Link></Button>
              </div>
            </motion.div>

            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.6 }} className="glass-strong rounded-3xl p-8 border border-white/10">
              <div className="grid gap-4">
                {courses.slice(0, 3).map((course) => (
                  <div key={course.title} className="rounded-2xl border border-white/10 bg-white/5 p-4 flex items-center justify-between">
                    <div>
                      <p className="font-semibold">{course.title}</p>
                      <p className="text-xs text-muted-foreground">{course.duration}</p>
                    </div>
                    <span className="text-primary font-bold">{course.price}</span>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      <section id="courses" className="max-w-7xl mx-auto px-6 py-20">
        <h2 className="text-3xl font-black mb-8">Popular Courses</h2>
        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-5">
          {courses.map((course) => (
            <Card key={course.title} className="card-hover glass border-white/10">
              <CardContent className="p-6 space-y-3">
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center"><Sparkles className="w-5 h-5 text-primary" /></div>
                <h3 className="text-xl font-bold">{course.title}</h3>
                <p className="text-sm text-muted-foreground">{course.duration} • {course.price}</p>
                <Button className="w-full" asChild><Link href="/register">Enroll</Link></Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-6 py-20 grid lg:grid-cols-4 gap-5">
        {[
          ["500+", "Students"],
          ["20+", "Courses"],
          ["15+", "Expert Teachers"],
          ["95%", "Job Rate"],
        ].map(([a, b]) => (
          <Card key={b} className="glass border-white/10"><CardContent className="p-6"><p className="text-4xl font-black text-primary"><CountUp value={parseInt(a)} suffix={a.includes("%") ? "%" : "+"} /></p><p className="text-sm text-muted-foreground mt-2">{b}</p></CardContent></Card>
        ))}
      </section>

      <section className="max-w-7xl mx-auto px-6 py-20">
        <h2 className="text-3xl font-black mb-8">Testimonials</h2>
        <AnimatePresence mode="wait">
          <motion.div key={index} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }} transition={{ duration: 0.35 }}>
            <Card className="glass border-white/10"><CardContent className="p-8"><Star className="w-5 h-5 text-amber-400 mb-4" /><p className="text-lg mb-4">“{testimonials[index].text}”</p><p className="text-sm text-muted-foreground">— {testimonials[index].name}</p></CardContent></Card>
          </motion.div>
        </AnimatePresence>
      </section>

      <section className="max-w-7xl mx-auto px-6 py-20 grid lg:grid-cols-2 gap-8 items-start">
        <Card className="glass border-white/10"><CardContent className="p-6 space-y-4"><h2 className="text-2xl font-black">Contact</h2><p className="text-sm text-muted-foreground flex gap-2 items-center"><Phone className="w-4 h-4" />+92 300 0000000</p><p className="text-sm text-muted-foreground flex gap-2 items-center"><Mail className="w-4 h-4" />info@aiacademy.com</p><p className="text-sm text-muted-foreground flex gap-2 items-center"><MapPin className="w-4 h-4" />Main Campus, Lahore</p><Button asChild><Link href="/contact">Contact Us</Link></Button></CardContent></Card>
        <div className="rounded-3xl overflow-hidden border border-white/10 min-h-[320px] bg-card">
          <iframe title="map" src="about:blank" className="w-full h-full min-h-[320px]" />
        </div>
      </section>
    </div>
  );
}
