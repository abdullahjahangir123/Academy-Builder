import { useEffect, useState } from "react";
import { MessageSquare, Mail, User, Clock, CheckCircle2, Circle } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

interface Inquiry {
  id: number;
  name: string;
  email: string;
  message: string;
  status: string;
  createdAt: string;
}

export default function AdminInquiriesPage() {
  const { token } = useAuth();
  const { toast } = useToast();
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<Inquiry | null>(null);

  const fetchInquiries = () => {
    fetch(`${BASE}/api/admin/inquiries`, { headers: { Authorization: `Bearer ${token}` } })
      .then((r) => r.json())
      .then((d) => setInquiries(Array.isArray(d) ? d : []))
      .catch(() => setInquiries([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchInquiries(); }, [token]);

  const markRead = async (id: number) => {
    await fetch(`${BASE}/api/admin/inquiries/${id}/read`, {
      method: "PATCH",
      headers: { Authorization: `Bearer ${token}` },
    });
    fetchInquiries();
    if (selected?.id === id) setSelected((s) => s ? { ...s, status: "READ" } : s);
    toast({ title: "Marked as read" });
  };

  const newCount = inquiries.filter((i) => i.status === "NEW").length;

  return (
    <AppShell title="Contact Inquiries" subtitle="Messages from the public contact form">
      <div className="p-6 space-y-6 fade-in-up">
        {/* Summary */}
        <div className="grid grid-cols-3 gap-4">
          {[
            { label: "Total", value: inquiries.length, color: "text-foreground" },
            { label: "New", value: newCount, color: "text-amber-400" },
            { label: "Read", value: inquiries.length - newCount, color: "text-emerald-400" },
          ].map(({ label, value, color }) => (
            <Card key={label}>
              <CardContent className="p-4 text-center">
                <p className={`text-2xl font-black ${color}`}>{loading ? "—" : value}</p>
                <p className="text-xs text-muted-foreground mt-1">{label}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="grid xl:grid-cols-5 gap-6">
          {/* List */}
          <Card className="xl:col-span-2">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-primary" />
                All Messages
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 max-h-[60vh] overflow-y-auto pr-1">
              {loading
                ? [...Array(5)].map((_, i) => <div key={i} className="h-16 shimmer rounded-lg" />)
                : inquiries.length === 0
                ? (
                  <div className="text-center py-12">
                    <MessageSquare className="w-10 h-10 text-muted-foreground/20 mx-auto mb-3" />
                    <p className="text-sm text-muted-foreground">No inquiries yet</p>
                  </div>
                )
                : inquiries.map((inq) => (
                  <button
                    key={inq.id}
                    onClick={() => setSelected(inq)}
                    className={`w-full text-left p-3 rounded-xl border transition-all duration-150 ${
                      selected?.id === inq.id
                        ? "border-primary/40 bg-primary/5"
                        : "border-border hover:border-primary/20 hover:bg-white/2"
                    }`}
                  >
                    <div className="flex items-start gap-2">
                      <div className="flex-shrink-0 mt-0.5">
                        {inq.status === "NEW"
                          ? <Circle className="w-3 h-3 text-amber-400 fill-amber-400" />
                          : <CheckCircle2 className="w-3 h-3 text-emerald-400" />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="text-sm font-semibold truncate">{inq.name}</p>
                          {inq.status === "NEW" && (
                            <Badge variant="outline" className="text-[9px] px-1 py-0 border-amber-500/30 text-amber-400 bg-amber-500/10 flex-shrink-0">
                              NEW
                            </Badge>
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground truncate">{inq.message}</p>
                        <p className="text-[10px] text-muted-foreground mt-0.5">
                          {new Date(inq.createdAt).toLocaleDateString("en", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })}
                        </p>
                      </div>
                    </div>
                  </button>
                ))}
            </CardContent>
          </Card>

          {/* Detail */}
          <Card className="xl:col-span-3">
            {selected ? (
              <>
                <CardHeader className="pb-3 border-b border-border">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <CardTitle className="text-base">{selected.name}</CardTitle>
                      <p className="text-xs text-muted-foreground mt-0.5">{selected.email}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className={selected.status === "NEW" ? "border-amber-500/30 text-amber-400 bg-amber-500/10" : "border-emerald-500/30 text-emerald-400 bg-emerald-500/10"}>
                        {selected.status}
                      </Badge>
                      {selected.status === "NEW" && (
                        <Button size="sm" variant="outline" onClick={() => markRead(selected.id)} className="h-7 text-xs">
                          Mark as Read
                        </Button>
                      )}
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="p-6 space-y-5">
                  <div className="flex flex-wrap gap-4 text-sm">
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <User className="w-4 h-4" />
                      <span>{selected.name}</span>
                    </div>
                    <a href={`mailto:${selected.email}`} className="flex items-center gap-2 text-primary hover:underline">
                      <Mail className="w-4 h-4" />
                      <span>{selected.email}</span>
                    </a>
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Clock className="w-4 h-4" />
                      <span>{new Date(selected.createdAt).toLocaleString("en", { dateStyle: "medium", timeStyle: "short" })}</span>
                    </div>
                  </div>
                  <div className="p-5 rounded-xl bg-muted/20 border border-white/8">
                    <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">Message</p>
                    <p className="text-sm leading-relaxed whitespace-pre-wrap">{selected.message}</p>
                  </div>
                  <Button asChild variant="outline" className="gap-2">
                    <a href={`mailto:${selected.email}?subject=Re: Your inquiry to AI Academy`}>
                      <Mail className="w-4 h-4" />Reply via Email
                    </a>
                  </Button>
                </CardContent>
              </>
            ) : (
              <CardContent className="flex items-center justify-center h-full min-h-[300px]">
                <div className="text-center">
                  <MessageSquare className="w-10 h-10 text-muted-foreground/20 mx-auto mb-3" />
                  <p className="text-sm text-muted-foreground">Select a message to view details</p>
                </div>
              </CardContent>
            )}
          </Card>
        </div>
      </div>
    </AppShell>
  );
}
