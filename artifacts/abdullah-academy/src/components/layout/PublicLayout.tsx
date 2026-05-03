import { Link, useLocation } from "wouter";
import { GraduationCap, Menu, X, BookOpen, Info, Phone, Home, BadgeCheck } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { cn } from "@/lib/utils";

const navLinks = [
  { href: "/", label: "Home", icon: Home },
  { href: "/courses", label: "Courses", icon: BookOpen },
  { href: "/about", label: "About", icon: Info },
  { href: "/contact", label: "Contact", icon: Phone },
];

const footerCourses = [
  { slug: "web-development-bootcamp", title: "Web Development Bootcamp" },
  { slug: "ui-ux-design-mastery", title: "UI/UX Design Mastery" },
  { slug: "networking-fundamentals", title: "Networking Fundamentals" },
  { slug: "motor-bike-repairing", title: "Motor Bike Repairing" },
  { slug: "health-safety-environment", title: "HSE Course" },
  { slug: "domestic-electrician", title: "Domestic Electrician" },
];

function PublicNav() {
  const [open, setOpen] = useState(false);
  const [location] = useLocation();
  const { user, token } = useAuth();

  const dashboardPath = !token || !user
    ? "/login"
    : user.role === "super_admin"
    ? "/admin"
    : user.role === "room_admin"
    ? "/room-admin"
    : "/student";

  return (
    <header className="sticky top-0 z-40 border-b border-white/8 bg-background/80 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-3 group">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-lg shadow-primary/20 group-hover:scale-105 transition-transform">
            <GraduationCap className="w-4 h-4 text-white" />
          </div>
          <div>
            <p className="font-bold text-sm leading-none">AI Academy</p>
            <p className="text-[10px] text-muted-foreground leading-none mt-0.5">Learn Smarter. Grow Faster.</p>
          </div>
        </Link>

        <nav className="hidden md:flex items-center gap-1">
          {navLinks.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              className={cn(
                "px-4 py-2 rounded-lg text-sm font-medium transition-all duration-150",
                location === href
                  ? "bg-primary/10 text-primary"
                  : "text-muted-foreground hover:text-foreground hover:bg-white/5"
              )}
            >
              {label}
            </Link>
          ))}
        </nav>

        <div className="hidden md:flex items-center gap-2">
          {token && user ? (
            <Button asChild size="sm">
              <Link href={dashboardPath}>Go to Dashboard</Link>
            </Button>
          ) : (
            <>
              <Button asChild variant="ghost" size="sm">
                <Link href="/login">Sign In</Link>
              </Button>
              <Button asChild size="sm">
                <Link href="/register">Enroll Now</Link>
              </Button>
            </>
          )}
        </div>

        <button
          className="md:hidden w-9 h-9 rounded-lg border border-border flex items-center justify-center"
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
        </button>
      </div>

      {open && (
        <div className="md:hidden border-t border-border bg-background/95 backdrop-blur-xl px-6 py-4 space-y-1">
          {navLinks.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              onClick={() => setOpen(false)}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all",
                location === href ? "bg-primary/10 text-primary" : "text-muted-foreground hover:text-foreground hover:bg-white/5"
              )}
            >
              <Icon className="w-4 h-4" />
              {label}
            </Link>
          ))}
          <div className="pt-2 border-t border-border flex gap-2">
            {token && user ? (
              <Button asChild size="sm" className="flex-1">
                <Link href={dashboardPath} onClick={() => setOpen(false)}>Dashboard</Link>
              </Button>
            ) : (
              <>
                <Button asChild variant="outline" size="sm" className="flex-1">
                  <Link href="/login" onClick={() => setOpen(false)}>Sign In</Link>
                </Button>
                <Button asChild size="sm" className="flex-1">
                  <Link href="/register" onClick={() => setOpen(false)}>Enroll</Link>
                </Button>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

function PublicFooter() {
  return (
    <footer className="border-t border-white/8 bg-background/60 mt-20">
      <div className="max-w-7xl mx-auto px-6 py-12 grid md:grid-cols-4 gap-8">
        {/* Brand */}
        <div className="md:col-span-1">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center">
              <GraduationCap className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold">AI Academy</span>
          </div>
          <p className="text-sm text-muted-foreground leading-relaxed mb-4">
            A modern AI-powered learning institute with expert teachers, live sessions, and a beautiful student experience.
          </p>
          <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-primary/30 bg-primary/10 text-primary text-xs font-semibold">
            <BadgeCheck className="w-3 h-3" /> Admissions Open
          </div>
        </div>

        {/* Navigation */}
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">Navigation</p>
          <div className="space-y-2">
            {navLinks.map(({ href, label }) => (
              <Link key={href} href={href} className="block text-sm text-muted-foreground hover:text-foreground transition-colors">
                {label}
              </Link>
            ))}
            <Link href="/register" className="block text-sm text-muted-foreground hover:text-foreground transition-colors">Register</Link>
          </div>
        </div>

        {/* Courses */}
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">Top Courses</p>
          <div className="space-y-2">
            {footerCourses.map(({ slug, title }) => (
              <Link key={slug} href={`/courses/${slug}`} className="block text-sm text-muted-foreground hover:text-foreground transition-colors">
                {title}
              </Link>
            ))}
          </div>
        </div>

        {/* Account */}
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">Account</p>
          <div className="space-y-2">
            <Link href="/login" className="block text-sm text-muted-foreground hover:text-foreground transition-colors">Sign In</Link>
            <Link href="/register" className="block text-sm text-muted-foreground hover:text-foreground transition-colors">Register</Link>
          </div>
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3 mt-6">Contact</p>
          <div className="space-y-1">
            <p className="text-xs text-muted-foreground">Recognized by Cisco</p>
            <p className="text-xs text-muted-foreground">Pakistan's Largest IT Training Provider</p>
            <Link href="/contact" className="text-xs text-primary hover:underline font-medium block mt-2">Get in Touch →</Link>
          </div>
        </div>
      </div>

      <div className="border-t border-white/5 px-6 py-4 max-w-7xl mx-auto flex items-center justify-between flex-wrap gap-2">
        <p className="text-xs text-muted-foreground">© {new Date().getFullYear()} AI Academy. All rights reserved.</p>
        <p className="text-xs text-muted-foreground">Education Reimagined · Lahore, Pakistan</p>
      </div>
    </footer>
  );
}

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      <PublicNav />
      <main className="flex-1">{children}</main>
      <PublicFooter />
    </div>
  );
}
