import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Link } from "wouter";
import { Search, Clock, DollarSign, Tag, ArrowRight, Sparkles } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import PublicLayout from "@/components/layout/PublicLayout";

const courses = [
  {
    slug: "web-development-bootcamp",
    title: "Web Development Bootcamp",
    duration: "6 months",
    price: "Rs. 25,000",
    category: "Development",
    desc: "Build modern, responsive websites and web applications using HTML, CSS, JavaScript, React, and Node.js.",
    badge: "Most Popular",
    badgeColor: "bg-amber-500/20 text-amber-400 border-amber-500/30",
  },
  {
    slug: "data-science-python",
    title: "Data Science with Python",
    duration: "4 months",
    price: "Rs. 20,000",
    category: "Data",
    desc: "Learn Python, pandas, NumPy, and machine learning foundations to analyse real-world datasets.",
    badge: null,
    badgeColor: "",
  },
  {
    slug: "ui-ux-design-mastery",
    title: "UI/UX Design Mastery",
    duration: "3 months",
    price: "Rs. 15,000",
    category: "Design",
    desc: "Master Figma, user research, wireframing, and prototype design for apps and websites.",
    badge: null,
    badgeColor: "",
  },
  {
    slug: "digital-marketing-pro",
    title: "Digital Marketing Pro",
    duration: "2 months",
    price: "Rs. 12,000",
    category: "Marketing",
    desc: "Social media marketing, SEO, Google Ads, and analytics to grow any brand online.",
    badge: "Fast Track",
    badgeColor: "bg-emerald-500/20 text-emerald-400 border-emerald-500/30",
  },
  {
    slug: "mobile-app-development",
    title: "Mobile App Development",
    duration: "5 months",
    price: "Rs. 22,000",
    category: "Development",
    desc: "Build iOS and Android apps using React Native with backend integration and deployment.",
    badge: null,
    badgeColor: "",
  },
  {
    slug: "ai-machine-learning",
    title: "AI & Machine Learning",
    duration: "6 months",
    price: "Rs. 30,000",
    category: "AI",
    desc: "Deep learning, neural networks, NLP, and production AI deployment using TensorFlow and PyTorch.",
    badge: "New",
    badgeColor: "bg-primary/20 text-primary border-primary/30",
  },
];

const categoryColors: Record<string, string> = {
  Development: "text-blue-400 bg-blue-400/10",
  Data: "text-violet-400 bg-violet-400/10",
  Design: "text-pink-400 bg-pink-400/10",
  Marketing: "text-amber-400 bg-amber-400/10",
  AI: "text-emerald-400 bg-emerald-400/10",
};

const stagger = { hidden: {}, show: { transition: { staggerChildren: 0.06 } } };
const fadeUp = { hidden: { opacity: 0, y: 16 }, show: { opacity: 1, y: 0, transition: { duration: 0.35 } } };

export default function CoursesPage() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const categories = useMemo(() => ["All", ...Array.from(new Set(courses.map((c) => c.category)))], []);
  const filtered = courses.filter(
    (c) =>
      (category === "All" || c.category === category) &&
      c.title.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <PublicLayout>
      {/* Hero */}
      <section className="relative py-20 px-6 overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(79,70,229,0.15),transparent_40%)]" />
        <div className="relative max-w-3xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-primary/30 bg-primary/10 text-primary text-xs font-semibold mb-6 uppercase tracking-widest">
            <Sparkles className="w-3.5 h-3.5" />
            All Courses
          </div>
          <h1 className="text-5xl font-black mb-4">
            Find Your <span className="gradient-text">Perfect Course</span>
          </h1>
          <p className="text-muted-foreground text-lg">
            Six industry-focused tracks designed to take you from beginner to job-ready professional.
          </p>
        </div>
      </section>

      {/* Filters */}
      <section className="max-w-7xl mx-auto px-6 pb-8">
        <div className="flex flex-wrap gap-3">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              className="pl-9 h-10"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search courses…"
            />
          </div>
          <div className="flex gap-2 flex-wrap">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setCategory(cat)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-150 border ${
                  category === cat
                    ? "bg-primary text-primary-foreground border-primary"
                    : "border-border text-muted-foreground hover:text-foreground hover:border-white/20"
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
        {filtered.length === 0 ? (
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
                <Card className="card-hover glass border-white/10 h-full flex flex-col">
                  <CardContent className="p-6 flex flex-col flex-1 space-y-4">
                    <div className="flex items-start justify-between gap-2">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold ${categoryColors[course.category] ?? "text-muted-foreground bg-muted"}`}>
                        <Tag className="w-3 h-3" />
                        {course.category}
                      </span>
                      {course.badge && (
                        <Badge variant="outline" className={`text-xs border ${course.badgeColor}`}>
                          {course.badge}
                        </Badge>
                      )}
                    </div>
                    <div>
                      <h3 className="text-lg font-bold mb-2">{course.title}</h3>
                      <p className="text-sm text-muted-foreground leading-relaxed">{course.desc}</p>
                    </div>
                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      <span className="flex items-center gap-1.5"><Clock className="w-3.5 h-3.5" />{course.duration}</span>
                      <span className="flex items-center gap-1.5"><DollarSign className="w-3.5 h-3.5" />{course.price}</span>
                    </div>
                    <div className="flex gap-2 mt-auto pt-2">
                      <Button asChild className="flex-1">
                        <Link href={`/courses/${course.slug}`}>
                          View Details <ArrowRight className="w-4 h-4 ml-1" />
                        </Link>
                      </Button>
                      <Button asChild variant="outline">
                        <Link href="/register">Enroll</Link>
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </motion.div>
        )}
      </section>
    </PublicLayout>
  );
}
