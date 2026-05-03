import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Mail, MapPin, Phone, Clock, Send, Loader2, CheckCircle2, MessageSquare } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import PublicLayout from "@/components/layout/PublicLayout";

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

interface InstituteInfo {
  phone: string;
  email: string;
  address: string;
  hours: string;
  mapEmbed: string;
}

export default function ContactPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [info, setInfo] = useState<InstituteInfo | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    fetch(`${BASE}/api/institute-info`)
      .then((r) => r.ok ? r.json() : null)
      .then((d) => d && setInfo(d))
      .catch(() => {});
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) {
      toast({ title: "All fields required", variant: "destructive" });
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`${BASE}/api/contact`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, message }),
      });
      if (!res.ok) throw new Error("Failed to send");
      setSent(true);
      setName(""); setEmail(""); setMessage("");
      toast({ title: "Message sent!", description: "We'll get back to you within 24 hours." });
    } catch {
      toast({ title: "Failed to send message", description: "Please try again or call us directly.", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const contactDetails = [
    { icon: Phone, label: "Phone", value: info?.phone ?? "+92 300 0000000", href: `tel:${info?.phone ?? ""}` },
    { icon: Mail, label: "Email", value: info?.email ?? "info@aiacademy.com", href: `mailto:${info?.email ?? ""}` },
    { icon: MapPin, label: "Address", value: info?.address ?? "Main Campus, Lahore", href: null },
    { icon: Clock, label: "Hours", value: info?.hours ?? "Mon–Sat, 9:00 AM – 7:00 PM", href: null },
  ];

  return (
    <PublicLayout>
      {/* Hero */}
      <section className="relative py-20 px-6 overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(79,70,229,0.15),transparent_40%)]" />
        <div className="relative max-w-3xl mx-auto text-center">
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-primary/30 bg-primary/10 text-primary text-xs font-semibold mb-6 uppercase tracking-widest">
              <MessageSquare className="w-3.5 h-3.5" />
              Get in Touch
            </div>
            <h1 className="text-5xl font-black mb-4">Contact <span className="gradient-text">AI Academy</span></h1>
            <p className="text-muted-foreground text-lg max-w-xl mx-auto">Have a question about our courses, fees, or admission? We're here to help — reach out anytime.</p>
          </motion.div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-6 pb-24 grid lg:grid-cols-5 gap-8">
        {/* Form */}
        <Card className="lg:col-span-3 glass border-white/10">
          <CardContent className="p-8">
            {sent ? (
              <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="text-center py-12">
                <div className="w-16 h-16 rounded-full bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center mx-auto mb-5">
                  <CheckCircle2 className="w-8 h-8 text-emerald-400" />
                </div>
                <h2 className="text-2xl font-bold mb-2">Message Sent!</h2>
                <p className="text-muted-foreground mb-6">Thank you for reaching out. Our team will get back to you within 24 hours.</p>
                <Button variant="outline" onClick={() => setSent(false)}>Send Another Message</Button>
              </motion.div>
            ) : (
              <>
                <h2 className="text-2xl font-bold mb-6">Send a Message</h2>
                <form onSubmit={handleSubmit} className="space-y-5">
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Your Name</Label>
                      <Input placeholder="e.g. Aisha Rahman" value={name} onChange={(e) => setName(e.target.value)} required className="h-11" />
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Email Address</Label>
                      <Input type="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} required className="h-11" />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Message</Label>
                    <Textarea
                      placeholder="Tell us how we can help — ask about courses, fees, admission, or anything else…"
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      required
                      className="min-h-[140px] resize-none"
                    />
                  </div>
                  <Button type="submit" className="w-full h-11 font-semibold" disabled={loading}>
                    {loading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Send className="w-4 h-4 mr-2" />}
                    {loading ? "Sending…" : "Send Message"}
                  </Button>
                </form>
              </>
            )}
          </CardContent>
        </Card>

        {/* Contact info */}
        <div className="lg:col-span-2 space-y-4">
          <h2 className="text-xl font-bold">Contact Details</h2>
          {contactDetails.map(({ icon: Icon, label, value, href }) => (
            <Card key={label} className="glass border-white/10">
              <CardContent className="p-4 flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <Icon className="w-4.5 h-4.5 text-primary" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-0.5">{label}</p>
                  {href ? (
                    <a href={href} className="text-sm font-medium hover:text-primary transition-colors">{value}</a>
                  ) : (
                    <p className="text-sm font-medium">{value}</p>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}

          {/* Map embed */}
          {info?.mapEmbed ? (
            <div className="rounded-2xl overflow-hidden border border-white/10 h-48">
              <iframe title="map" src={info.mapEmbed} className="w-full h-full" allowFullScreen loading="lazy" />
            </div>
          ) : (
            <div className="rounded-2xl overflow-hidden border border-white/10 h-48 bg-muted/20 flex items-center justify-center">
              <div className="text-center">
                <MapPin className="w-8 h-8 text-muted-foreground/30 mx-auto mb-2" />
                <p className="text-xs text-muted-foreground">Map available soon</p>
              </div>
            </div>
          )}
        </div>
      </section>
    </PublicLayout>
  );
}
