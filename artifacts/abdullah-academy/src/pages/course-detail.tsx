import { useParams, Link } from "wouter";
import { motion } from "framer-motion";
import { Clock, CheckCircle2, ArrowLeft, BookOpen, Users, Award, ArrowRight, Sparkles, BadgeCheck } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import PublicLayout from "@/components/layout/PublicLayout";

const COURSES: Record<string, {
  title: string; category: string; duration: string; price: string;
  desc: string; badge?: string; thumbnailGrad: string; thumbnailIcon: string;
  outcomes: string[]; modules: { title: string; topics: string[] }[];
}> = {
  "web-development-bootcamp": {
    title: "Web Development Bootcamp",
    category: "Development",
    duration: "6 months",
    price: "Rs. 25,000",
    badge: "Most Popular",
    thumbnailGrad: "from-blue-600 to-blue-400",
    thumbnailIcon: "💻",
    desc: "A comprehensive, hands-on programme covering frontend and backend web development from scratch to deployment.",
    outcomes: [
      "Build complete, responsive websites using HTML5, CSS3, and JavaScript",
      "Master React for dynamic single-page applications",
      "Develop RESTful APIs with Node.js and Express",
      "Work with databases: PostgreSQL and MongoDB",
      "Deploy apps to cloud platforms (Vercel, Render, AWS)",
      "Land a junior web developer role with a professional portfolio",
    ],
    modules: [
      { title: "Module 1: HTML & CSS Foundations", topics: ["HTML5 semantics", "Flexbox & Grid", "Responsive design", "Tailwind CSS"] },
      { title: "Module 2: JavaScript Essentials", topics: ["ES6+ syntax", "DOM manipulation", "Async / await", "Fetch API"] },
      { title: "Module 3: React Development", topics: ["Components & props", "Hooks & state", "React Router", "React Query"] },
      { title: "Module 4: Backend with Node.js", topics: ["Express framework", "REST APIs", "Authentication (JWT)", "File uploads"] },
      { title: "Module 5: Databases", topics: ["PostgreSQL basics", "Drizzle ORM", "MongoDB & Mongoose", "Database design"] },
      { title: "Module 6: Deployment & Portfolio", topics: ["Git & GitHub", "CI/CD pipelines", "Cloud deployment", "Portfolio project"] },
    ],
  },
  "data-science-python": {
    title: "Data Science with Python",
    category: "Development",
    duration: "4 months",
    price: "Rs. 20,000",
    thumbnailGrad: "from-violet-600 to-violet-400",
    thumbnailIcon: "📊",
    desc: "Learn to collect, clean, analyse, and visualise data using Python's powerful data science ecosystem.",
    outcomes: [
      "Write proficient Python code for data analysis",
      "Use pandas, NumPy, and Matplotlib for EDA",
      "Build predictive ML models with scikit-learn",
      "Create interactive dashboards and visualisations",
      "Understand and apply statistical fundamentals",
      "Complete a full data science project end-to-end",
    ],
    modules: [
      { title: "Module 1: Python for Data Science", topics: ["Python fundamentals", "NumPy arrays", "pandas DataFrames", "File I/O"] },
      { title: "Module 2: Data Wrangling", topics: ["Cleaning missing data", "Feature engineering", "Merging datasets", "Data pipelines"] },
      { title: "Module 3: Visualisation", topics: ["Matplotlib", "Seaborn", "Plotly interactive charts", "Storytelling with data"] },
      { title: "Module 4: Machine Learning", topics: ["Supervised learning", "Model evaluation", "scikit-learn", "Cross-validation"] },
    ],
  },
  "ui-ux-design-mastery": {
    title: "UI/UX Design Mastery",
    category: "Designing",
    duration: "3 months",
    price: "Rs. 15,000",
    thumbnailGrad: "from-pink-600 to-rose-400",
    thumbnailIcon: "🎨",
    desc: "Master the complete design process from user research to high-fidelity prototypes using industry-standard tools.",
    outcomes: [
      "Conduct user interviews and usability testing",
      "Create wireframes and user flows",
      "Design pixel-perfect interfaces in Figma",
      "Build clickable interactive prototypes",
      "Apply design systems and component libraries",
      "Build a professional UX case study portfolio",
    ],
    modules: [
      { title: "Module 1: UX Fundamentals", topics: ["Design thinking", "User research", "Empathy mapping", "Personas"] },
      { title: "Module 2: Information Architecture", topics: ["User flows", "Sitemaps", "Wireframing", "Card sorting"] },
      { title: "Module 3: UI Design in Figma", topics: ["Typography & colour", "Components & variants", "Auto layout", "Design tokens"] },
      { title: "Module 4: Prototyping & Testing", topics: ["Interactive prototypes", "Usability testing", "Iteration", "Handoff to dev"] },
    ],
  },
  "digital-marketing-pro": {
    title: "Digital Marketing Pro",
    category: "Development",
    duration: "2 months",
    price: "Rs. 12,000",
    badge: "Fast Track",
    thumbnailGrad: "from-amber-600 to-orange-400",
    thumbnailIcon: "📈",
    desc: "A fast-track course covering every major digital marketing channel — from SEO to paid ads to social media.",
    outcomes: [
      "Develop a complete digital marketing strategy",
      "Run and optimise Google and Meta ad campaigns",
      "Grow social media audiences organically",
      "Implement on-page and technical SEO",
      "Track KPIs using Google Analytics 4",
      "Freelance or join a marketing team with confidence",
    ],
    modules: [
      { title: "Module 1: Marketing Foundations", topics: ["Brand strategy", "Target audience", "Marketing funnel", "Content strategy"] },
      { title: "Module 2: SEO", topics: ["Keyword research", "On-page SEO", "Link building", "Technical SEO"] },
      { title: "Module 3: Paid Advertising", topics: ["Google Ads", "Meta Ads", "Retargeting", "Budget optimisation"] },
      { title: "Module 4: Analytics & Growth", topics: ["Google Analytics 4", "UTM tracking", "A/B testing", "Reporting"] },
    ],
  },
  "mobile-app-development": {
    title: "Mobile App Development",
    category: "Development",
    duration: "5 months",
    price: "Rs. 22,000",
    thumbnailGrad: "from-cyan-600 to-blue-400",
    thumbnailIcon: "📱",
    desc: "Build production-ready iOS and Android applications using React Native, from UI to backend integration.",
    outcomes: [
      "Set up a full React Native development environment",
      "Build cross-platform mobile UIs with Expo",
      "Implement navigation, state management, and animations",
      "Connect to REST APIs and real-time data sources",
      "Publish apps to App Store and Google Play",
      "Build 3 complete apps for your portfolio",
    ],
    modules: [
      { title: "Module 1: React Native Basics", topics: ["Expo setup", "Core components", "Styling", "Navigation"] },
      { title: "Module 2: State & Data", topics: ["Context API", "Redux Toolkit", "React Query", "AsyncStorage"] },
      { title: "Module 3: Native Features", topics: ["Camera & media", "Push notifications", "Location services", "Offline support"] },
      { title: "Module 4: Backend Integration", topics: ["REST API calls", "Auth flows", "Real-time with WebSockets", "App deployment"] },
    ],
  },
  "ai-machine-learning": {
    title: "AI & Machine Learning",
    category: "Development",
    duration: "6 months",
    price: "Rs. 30,000",
    badge: "New",
    thumbnailGrad: "from-emerald-600 to-teal-400",
    thumbnailIcon: "🤖",
    desc: "A deep dive into modern AI and machine learning — from classical algorithms to neural networks and production deployment.",
    outcomes: [
      "Understand and implement classical ML algorithms",
      "Build and train deep learning models with PyTorch",
      "Apply NLP techniques to real text data",
      "Work with CNNs for computer vision tasks",
      "Deploy ML models as production APIs",
      "Complete an end-to-end AI capstone project",
    ],
    modules: [
      { title: "Module 1: ML Foundations", topics: ["Linear/logistic regression", "Decision trees", "Ensemble methods", "Model evaluation"] },
      { title: "Module 2: Deep Learning", topics: ["Neural networks", "PyTorch", "Backpropagation", "Regularisation"] },
      { title: "Module 3: Computer Vision", topics: ["CNNs", "Transfer learning", "Image classification", "Object detection"] },
      { title: "Module 4: NLP", topics: ["Text preprocessing", "Transformers", "BERT fine-tuning", "LLM APIs"] },
      { title: "Module 5: MLOps & Deployment", topics: ["FastAPI model serving", "Docker", "CI/CD for ML", "Monitoring"] },
    ],
  },
  "networking-fundamentals": {
    title: "Networking Fundamentals",
    category: "Networking",
    duration: "3 months",
    price: "Rs. 18,000",
    badge: "Cisco Certified",
    thumbnailGrad: "from-sky-600 to-blue-400",
    thumbnailIcon: "🌐",
    desc: "Cisco-certified networking course covering LAN/WAN, TCP/IP, routing, switching, and network security basics.",
    outcomes: [
      "Understand core networking concepts and protocols",
      "Configure routers and switches using Cisco IOS",
      "Design and implement LAN/WAN infrastructure",
      "Apply network security fundamentals",
      "Prepare for the Cisco CCNA certification exam",
      "Troubleshoot common network issues",
    ],
    modules: [
      { title: "Module 1: Networking Basics", topics: ["OSI & TCP/IP models", "IP addressing", "Subnetting", "Network devices"] },
      { title: "Module 2: Routing & Switching", topics: ["VLANs", "STP", "Static & dynamic routing", "OSPF"] },
      { title: "Module 3: Network Security", topics: ["Firewalls", "ACLs", "VPNs", "Network monitoring"] },
      { title: "Module 4: CCNA Prep", topics: ["Cisco IOS basics", "Troubleshooting", "Practice labs", "Exam strategies"] },
    ],
  },
  "motor-bike-repairing": {
    title: "Motor Bike Repairing",
    category: "Vocational Training",
    duration: "4 months",
    price: "Rs. 8,000",
    badge: "Admission Open",
    thumbnailGrad: "from-red-600 to-orange-500",
    thumbnailIcon: "🏍️",
    desc: "Hands-on motor bike repair and maintenance course covering engine overhaul, electrical systems, and diagnostics for professional mechanics.",
    outcomes: [
      "Identify and service all major motor bike components",
      "Perform engine overhaul and rebuild",
      "Diagnose and repair electrical faults",
      "Service fuel systems and carburettors",
      "Work on braking and suspension systems",
      "Start your own workshop or join a reputed garage",
    ],
    modules: [
      { title: "Module 1: Engine Fundamentals", topics: ["2-stroke vs 4-stroke", "Engine components", "Basic tools", "Safety practices"] },
      { title: "Module 2: Engine Overhaul", topics: ["Dismantling & assembly", "Piston & valves", "Crankshaft", "Gaskets & seals"] },
      { title: "Module 3: Electrical Systems", topics: ["Wiring diagrams", "Battery & charging", "Ignition system", "Lighting"] },
      { title: "Module 4: Maintenance & Diagnostics", topics: ["Routine servicing", "Fuel system", "Brakes & suspension", "Fault diagnosis"] },
    ],
  },
  "health-safety-environment": {
    title: "Health, Safety and Environment (HSE)",
    category: "Vocational Training",
    duration: "3 months",
    price: "Rs. 10,000",
    badge: "Admission Open",
    thumbnailGrad: "from-green-600 to-emerald-400",
    thumbnailIcon: "🦺",
    desc: "An industry-recognised HSE course covering fire prevention, accident prevention, risk assessment, and occupational safety standards.",
    outcomes: [
      "Understand core HSE regulations and standards",
      "Identify workplace hazards and conduct risk assessments",
      "Implement fire prevention and emergency procedures",
      "Apply accident prevention techniques",
      "Use personal protective equipment correctly",
      "Qualify for HSE officer roles in construction and industry",
    ],
    modules: [
      { title: "Module 1: Introduction to HSE", topics: ["HSE legislation", "Workplace health", "Safety culture", "PPE"] },
      { title: "Module 2: Fire Prevention", topics: ["Fire triangle", "Fire classes", "Extinguisher types", "Evacuation drills"] },
      { title: "Module 3: Accident Prevention", topics: ["Hazard identification", "Risk assessment", "Incident reporting", "COSHH"] },
      { title: "Module 4: Environmental Safety", topics: ["Waste management", "Chemical handling", "Environmental regulations", "HSE audits"] },
    ],
  },
  "domestic-electrician": {
    title: "Domestic Electrician",
    category: "Vocational Training",
    duration: "4 months",
    price: "Rs. 9,000",
    badge: "Admission Open",
    thumbnailGrad: "from-yellow-500 to-amber-400",
    thumbnailIcon: "⚡",
    desc: "Key course highlights: Domestic wiring and installation safety, tools and protective equipment, and fault diagnosis for home electrical systems.",
    outcomes: [
      "Read and understand electrical wiring diagrams",
      "Install domestic electrical circuits safely",
      "Wire switches, sockets, and distribution boards",
      "Diagnose and repair common electrical faults",
      "Comply with electrical safety regulations",
      "Start a career as a certified domestic electrician",
    ],
    modules: [
      { title: "Module 1: Electrical Fundamentals", topics: ["Ohm's Law", "AC/DC circuits", "Electrical tools", "Safety regulations"] },
      { title: "Module 2: Domestic Wiring", topics: ["Wiring systems", "Cable selection", "Conduit installation", "Circuit design"] },
      { title: "Module 3: Installations", topics: ["Switches & sockets", "Distribution boards", "MCBs & RCDs", "Earthing systems"] },
      { title: "Module 4: Fault Diagnosis", topics: ["Test equipment", "Fault finding", "Repairs & replacements", "Safety checks"] },
    ],
  },
};

export default function CourseDetailPage() {
  const params = useParams<{ slug: string }>();
  const slug = params.slug ?? "";
  const course = COURSES[slug];

  if (!course) {
    return (
      <PublicLayout>
        <div className="max-w-3xl mx-auto px-6 py-32 text-center">
          <div className="w-16 h-16 rounded-2xl bg-muted flex items-center justify-center mx-auto mb-5">
            <BookOpen className="w-8 h-8 text-muted-foreground" />
          </div>
          <h1 className="text-3xl font-black mb-3">Course Not Found</h1>
          <p className="text-muted-foreground mb-8">This course doesn't exist or may have been removed.</p>
          <Button asChild><Link href="/courses"><ArrowLeft className="w-4 h-4 mr-2" />Back to Courses</Link></Button>
        </div>
      </PublicLayout>
    );
  }

  return (
    <PublicLayout>
      {/* Thumbnail Hero */}
      <section className={`relative overflow-hidden py-20 px-6 bg-gradient-to-br ${course.thumbnailGrad}`}>
        <div className="absolute inset-0 opacity-10" style={{ backgroundImage: "linear-gradient(rgba(255,255,255,0.05) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,0.05) 1px,transparent 1px)", backgroundSize: "48px 48px" }} />
        <div className="absolute right-8 top-1/2 -translate-y-1/2 text-[130px] opacity-15 select-none pointer-events-none">{course.thumbnailIcon}</div>
        <div className="relative max-w-5xl mx-auto">
          <Link href="/courses" className="inline-flex items-center gap-2 text-sm text-white/70 hover:text-white mb-8 transition-colors">
            <ArrowLeft className="w-4 h-4" />Back to Courses
          </Link>
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
            <div className="flex flex-wrap items-center gap-3 mb-4">
              <span className="text-xs font-semibold uppercase tracking-wider text-white/90 px-3 py-1 rounded-full bg-white/15 border border-white/20">
                {course.category}
              </span>
              {course.badge && (
                <span className="text-xs font-bold text-white px-3 py-1 rounded-full bg-red-500/80 border border-red-400/40 flex items-center gap-1">
                  <BadgeCheck className="w-3 h-3" />{course.badge}
                </span>
              )}
            </div>
            <h1 className="text-4xl lg:text-5xl font-black mb-4 text-white">{course.title}</h1>
            <p className="text-lg text-white/80 max-w-2xl mb-6">{course.desc}</p>
            <div className="flex flex-wrap items-center gap-6 text-sm text-white/70 mb-8">
              <span className="flex items-center gap-2"><Clock className="w-4 h-4" />Duration: <strong className="text-white">{course.duration}</strong></span>
              <span className="flex items-center gap-2"><Users className="w-4 h-4" />Batch starting soon</span>
            </div>
            <div className="flex flex-wrap gap-3">
              <Button asChild size="lg" className="bg-white text-gray-900 hover:bg-white/90 font-bold">
                <Link href="/register">Enroll Now <ArrowRight className="w-4 h-4 ml-2" /></Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="border-white/30 text-white hover:bg-white/10">
                <Link href="/contact">Ask a Question</Link>
              </Button>
            </div>
          </motion.div>
        </div>
      </section>

      <div className="max-w-5xl mx-auto px-6 py-16 grid lg:grid-cols-3 gap-10">
        {/* Main content */}
        <div className="lg:col-span-2 space-y-12">
          {/* Outcomes */}
          <div>
            <h2 className="text-2xl font-black mb-6 flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                <Award className="w-4 h-4 text-primary" />
              </div>
              What You'll Learn
            </h2>
            <div className="grid sm:grid-cols-2 gap-3">
              {course.outcomes.map((o) => (
                <div key={o} className="flex items-start gap-3 p-3 rounded-xl border border-white/8 bg-white/2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 mt-0.5 flex-shrink-0" />
                  <p className="text-sm text-muted-foreground leading-relaxed">{o}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Curriculum */}
          <div>
            <h2 className="text-2xl font-black mb-6 flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                <BookOpen className="w-4 h-4 text-primary" />
              </div>
              Course Curriculum
            </h2>
            <div className="space-y-3">
              {course.modules.map((mod, i) => (
                <Card key={i} className="glass border-white/10">
                  <CardContent className="p-5">
                    <p className="font-semibold mb-3">{mod.title}</p>
                    <div className="flex flex-wrap gap-2">
                      {mod.topics.map((t) => (
                        <span key={t} className="text-xs px-2.5 py-1 rounded-lg bg-muted/40 text-muted-foreground border border-white/8">
                          {t}
                        </span>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-5">
          <Card className="glass border-primary/20 sticky top-24">
            <CardContent className="p-6 space-y-5">
              <div>
                <p className="text-3xl font-black text-primary">{course.price}</p>
                <p className="text-xs text-muted-foreground mt-0.5">One-time payment · Installments available</p>
              </div>
              <div className="space-y-2 text-sm">
                <div className="flex items-center justify-between py-2 border-b border-white/8">
                  <span className="text-muted-foreground">Duration</span>
                  <span className="font-semibold">{course.duration}</span>
                </div>
                <div className="flex items-center justify-between py-2 border-b border-white/8">
                  <span className="text-muted-foreground">Category</span>
                  <span className="font-semibold">{course.category}</span>
                </div>
                <div className="flex items-center justify-between py-2 border-b border-white/8">
                  <span className="text-muted-foreground">Modules</span>
                  <span className="font-semibold">{course.modules.length}</span>
                </div>
                <div className="flex items-center justify-between py-2">
                  <span className="text-muted-foreground">Certificate</span>
                  <span className="font-semibold text-emerald-400">Included</span>
                </div>
              </div>
              <Button asChild className="w-full h-11 font-semibold">
                <Link href="/register">Enroll Now <ArrowRight className="w-4 h-4 ml-2" /></Link>
              </Button>
              <Button asChild variant="outline" className="w-full">
                <Link href="/contact">Request Brochure</Link>
              </Button>
              <p className="text-[11px] text-muted-foreground text-center">
                Free career counselling session included with enrollment
              </p>
            </CardContent>
          </Card>

          <Card className="glass border-white/10">
            <CardContent className="p-5">
              <div className="flex items-center gap-2 mb-3">
                <Sparkles className="w-4 h-4 text-primary" />
                <p className="text-sm font-semibold">Why choose AI Academy?</p>
              </div>
              {["Expert instructors with industry experience", "Live Q&A and doubt sessions", "Job placement assistance", "Lifetime access to course materials"].map((item) => (
                <div key={item} className="flex items-center gap-2 py-1.5 border-b border-white/5 last:border-0">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />
                  <p className="text-xs text-muted-foreground">{item}</p>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </PublicLayout>
  );
}
