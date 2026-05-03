import { useMemo, useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Link } from "wouter";
import { Search, Clock, ArrowRight, Sparkles, BadgeCheck, Loader2 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import PublicLayout from "@/components/layout/PublicLayout";

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

export const ALL_COURSES = [
  {
    slug: "web-development-bootcamp",
    title: "Web Development Bootcamp",
    duration: "6 months",
    price: "Rs. 25,000",
    category: "Development",
    desc: "Build modern, responsive websites and web applications using HTML, CSS, JavaScript, React, and Node.js.",
    badge: "Most Popular",
    thumbnailGrad: "from-blue-600 to-blue-400",
    thumbnailIcon: "💻",
    admissionOpen: true,
  },
  {
    slug: "data-science-python",
    title: "Data Science with Python",
    duration: "4 months",
    price: "Rs. 20,000",
    category: "Development",
    desc: "Learn Python, pandas, NumPy, and machine learning foundations to analyse real-world datasets.",
    badge: null,
    thumbnailGrad: "from-violet-600 to-violet-400",
    thumbnailIcon: "📊",
    admissionOpen: true,
  },
  {
    slug: "ui-ux-design-mastery",
    title: "UI/UX Design Mastery",
    duration: "3 months",
    price: "Rs. 15,000",
    category: "Designing",
    desc: "Master Figma, user research, wireframing, and prototype design for apps and websites.",
    badge: null,
    thumbnailGrad: "from-pink-600 to-rose-400",
    thumbnailIcon: "🎨",
    admissionOpen: true,
  },
  {
    slug: "digital-marketing-pro",
    title: "Digital Marketing Pro",
    duration: "2 months",
    price: "Rs. 12,000",
    category: "Development",
    desc: "Social media marketing, SEO, Google Ads, and analytics to grow any brand online.",
    badge: "Fast Track",
    thumbnailGrad: "from-amber-600 to-orange-400",
    thumbnailIcon: "📈",
    admissionOpen: true,
  },
  {
    slug: "mobile-app-development",
    title: "Mobile App Development",
    duration: "5 months",
    price: "Rs. 22,000",
    category: "Development",
    desc: "Build iOS and Android apps using React Native with backend integration and deployment.",
    badge: null,
    thumbnailGrad: "from-cyan-600 to-blue-400",
    thumbnailIcon: "📱",
    admissionOpen: false,
  },
  {
    slug: "ai-machine-learning",
    title: "AI & Machine Learning",
    duration: "6 months",
    price: "Rs. 30,000",
    category: "Development",
    desc: "Deep learning, neural networks, NLP, and production AI deployment using TensorFlow and PyTorch.",
    badge: "New",
    thumbnailGrad: "from-emerald-600 to-teal-400",
    thumbnailIcon: "🤖",
    admissionOpen: true,
  },
  {
    slug: "networking-fundamentals",
    title: "Networking Fundamentals",
    duration: "3 months",
    price: "Rs. 18,000",
    category: "Networking",
    desc: "Cisco-certified networking course covering LAN/WAN, TCP/IP, routing, switching, and network security.",
    badge: "Cisco Certified",
    thumbnailGrad: "from-sky-600 to-blue-400",
    thumbnailIcon: "🌐",
    admissionOpen: true,
  },
  {
    slug: "motor-bike-repairing",
    title: "Motor Bike Repairing",
    duration: "4 months",
    price: "Rs. 8,000",
    category: "Vocational Training Courses",
    desc: "Hands-on motor bike repair and maintenance course covering engine overhaul, electrical systems, and diagnostics.",
    badge: "Admission Open",
    thumbnailGrad: "from-red-600 to-orange-500",
    thumbnailIcon: "🏍️",
    admissionOpen: true,
  },
  {
    slug: "health-safety-environment",
    title: "Health, Safety and Environment (HSE)",
    duration: "3 months",
    price: "Rs. 10,000",
    category: "Vocational Training Courses",
    desc: "HSE course outline: 1) Introduction 2) Fire Prevention 3) Accident Prevention. Industry-recognised safety certification.",
    badge: "Admission Open",
    thumbnailGrad: "from-green-600 to-emerald-400",
    thumbnailIcon: "🦺",
    admissionOpen: true,
  },
  {
    slug: "domestic-electrician",
    title: "Domestic Electrician",
    duration: "4 months",
    price: "Rs. 9,000",
    category: "Vocational Training Courses",
    desc: "Key course highlights: Domestic wiring and installation safety, tools and protective equipment, and fault diagnosis.",
    badge: "Admission Open",
    thumbnailGrad: "from-yellow-500 to-amber-400",
    thumbnailIcon: "⚡",
    admissionOpen: true,
  },
];

const CATEGORIES = ["All", "Development", "Designing", "Networking", "Vocational Training Courses"];

const stagger = { hidden: {}, show: { transition: { staggerChildren: 0.06 } } };
const fadeUp = { hidden: { opacity: 0, y: 16 }, show: { opacity: 1, y: 0, transition: { duration: 0.35 } } };

type CourseItem = {
  slug: string;
  title: string;
  duration: string;
  price: string | number;
  category: string;
  desc?: string;
  description?: string;
  badge?: string | null;
  thumbnailGrad: string;
  thumbnailIcon: string;
  admissionOpen: boolean;
};

function normaliseCourse(c: CourseItem): typeof ALL_COURSES[0] {
  return {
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
  };
}

function CourseCard({ course }: { course: typeof ALL_COURSES[0] }) {
  return (
    <Card className="card-hover glass border-white/10 h-full flex flex-col overflow-hidden">
      {/* Thumbnail */}
      <div className={`relative h-44 bg-gradient-to-br ${course.thumbnailGrad} flex items-center justify-center overflow-hidden`}>
        <span className="text-6xl select-none">{course.thumbnailIcon}</span>
        {/* Admission Open ribbon */}
        {course.admissionOpen && (
          <div className="absolute top-3 right-0 bg-red-500 text-white text-[10px] font-black px-3 py-1 shadow-lg flex items-center gap-1 rounded-l-full">
            <BadgeCheck className="w-3 h-3" /> ADMISSION OPEN
          </div>
        )}
        {course.badge && course.badge !== "Admission Open" && (
          <div className="absolute top-3 left-3 bg-black/40 backdrop-blur-sm text-white text-[10px] font-semibold px-2.5 py-1 rounded-full border border-white/20">
            {course.badge}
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
          <span>Duration: <span className="font-semibold text-foreground">{course.duration}</span></span>
        </div>

        <div className="flex gap-2 mt-auto pt-2">
          <Button asChild className="flex-1 h-9 text-sm">
            <Link href="/register">Enroll Now</Link>
          </Button>
          <Button asChild variant="outline" className="h-9 px-3 text-sm">
            <Link href={`/courses/${course.slug}`}>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

export default function CoursesPage() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [courses, setCourses] = useState(ALL_COURSES.map(normaliseCourse));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${BASE}/api/website/courses`)
      .then((r) => r.ok ? r.json() : Promise.reject())
      .then((data: CourseItem[]) => {
        if (Array.isArray(data) && data.length > 0) {
          setCourses(data.map(normaliseCourse));
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => courses.filter(
    (c) =>
      (category === "All" || c.category === category) &&
      c.title.toLowerCase().includes(search.toLowerCase())
  ), [search, category, courses]);

  return (
    <PublicLayout>
      {/* Hero */}
      <section className="relative py-20 px-6 overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(79,70,229,0.15),transparent_40%)]" />
        <div className="relative max-w-3xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-primary/30 bg-primary/10 text-primary text-xs font-semibold mb-6 uppercase tracking-widest">
            <Sparkles className="w-3.5 h-3.5" />
            Browse All Courses
          </div>
          <h1 className="text-5xl font-black mb-4">
            Browse Our <span className="gradient-text">Top Courses</span>
          </h1>
          <p className="text-muted-foreground text-lg">
            {loading
              ? "Loading courses…"
              : `${courses.length} industry-focused tracks designed to take you from beginner to job-ready professional.`}
          </p>
        </div>
      </section>

      {/* Filters */}
      <section className="max-w-7xl mx-auto px-6 pb-8">
        <div className="flex flex-wrap gap-3 items-center">
          <div className="relative flex-1 min-w-[200px] max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              className="pl-9 h-10"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search courses…"
            />
          </div>
          <div className="flex gap-2 flex-wrap">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setCategory(cat)}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-150 border ${
                  category === cat
                    ? "bg-primary text-white border-primary"
                    : "border-white/10 bg-white/3 text-muted-foreground hover:text-foreground hover:border-white/20"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Grid */}
      <section className="max-w-7xl mx-auto px-6 pb-24">
        {loading ? (
          <div className="flex justify-center py-24">
            <Loader2 className="w-8 h-8 animate-spin text-primary/50" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20">
            <Search className="w-10 h-10 text-muted-foreground/30 mx-auto mb-3" />
            <p className="text-muted-foreground">No courses match your search.</p>
            <Button variant="ghost" className="mt-4" onClick={() => { setSearch(""); setCategory("All"); }}>
              Clear filters
            </Button>
          </div>
        ) : (
          <motion.div
            variants={stagger}
            initial="hidden"
            animate="show"
            className="grid md:grid-cols-2 xl:grid-cols-3 gap-5"
          >
            {filtered.map((course) => (
              <motion.div key={course.slug} variants={fadeUp}>
                <CourseCard course={course} />
              </motion.div>
            ))}
          </motion.div>
        )}
      </section>
    </PublicLayout>
  );
}
