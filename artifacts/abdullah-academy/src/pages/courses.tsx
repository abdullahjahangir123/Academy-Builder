import { useEffect, useMemo, useState } from "react";
import { Link } from "wouter";
import { Search } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

const courses = [
  { slug: "web-development-bootcamp", title: "Web Development Bootcamp", duration: "6 months", price: "Rs. 25,000", category: "Development" },
  { slug: "data-science-python", title: "Data Science with Python", duration: "4 months", price: "Rs. 20,000", category: "Data" },
  { slug: "ui-ux-design-mastery", title: "UI/UX Design Mastery", duration: "3 months", price: "Rs. 15,000", category: "Design" },
  { slug: "digital-marketing-pro", title: "Digital Marketing Pro", duration: "2 months", price: "Rs. 12,000", category: "Marketing" },
  { slug: "mobile-app-development", title: "Mobile App Development", duration: "5 months", price: "Rs. 22,000", category: "Development" },
  { slug: "ai-machine-learning", title: "AI & Machine Learning", duration: "6 months", price: "Rs. 30,000", category: "AI" },
];

export default function CoursesPage() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const categories = useMemo(() => ["All", ...Array.from(new Set(courses.map((c) => c.category)))], []);
  const filtered = courses.filter((c) => (category === "All" || c.category === category) && c.title.toLowerCase().includes(search.toLowerCase()));
  return <div className="max-w-7xl mx-auto px-6 py-10"><div className="flex gap-3 mb-6"><div className="relative flex-1"><Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" /><Input className="pl-9" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search courses..." /></div><select className="h-10 rounded-md border border-border bg-background px-3" value={category} onChange={(e) => setCategory(e.target.value)}>{categories.map((c) => <option key={c}>{c}</option>)}</select></div><div className="grid md:grid-cols-2 xl:grid-cols-3 gap-5">{filtered.map((course) => <Card key={course.slug} className="card-hover"><CardContent className="p-6 space-y-3"><p className="text-xs uppercase tracking-wider text-primary">{course.category}</p><h3 className="text-xl font-bold">{course.title}</h3><p className="text-sm text-muted-foreground">{course.duration}</p><p className="font-bold">{course.price}</p><Button asChild className="w-full"><Link href={`/courses/${course.slug}`}>View Details</Link></Button></CardContent></Card>)}</div></div>;
}
