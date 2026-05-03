import { useEffect, useRef, useState, useCallback } from "react";
import {
  Camera, CameraOff, CheckCircle2, XCircle, AlertCircle,
  Loader2, UserCheck, CalendarDays, Scan, ShieldCheck, RefreshCw
} from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");
const MODEL_URL = "https://cdn.jsdelivr.net/npm/face-api.js@0.22.2/weights";

type FaceStatus = "idle" | "loading-models" | "requesting-camera" | "scanning" | "face-detected" | "no-face" | "verifying" | "verified" | "mismatch" | "error";
type Mode = "register" | "verify";

interface CheckIn {
  id: number;
  date: string;
  status: string;
  faceVerified: boolean;
  markedAt: string;
}

function statusLabel(s: FaceStatus) {
  switch (s) {
    case "loading-models": return "Loading AI models…";
    case "requesting-camera": return "Requesting camera access…";
    case "scanning": return "Scanning for face…";
    case "face-detected": return "Face detected!";
    case "no-face": return "No face found — position yourself in frame";
    case "verifying": return "Verifying identity…";
    case "verified": return "Identity verified!";
    case "mismatch": return "Face does not match — please retry";
    case "error": return "Error — check camera permissions";
    default: return "Initialise camera to begin";
  }
}

function statusColor(s: FaceStatus) {
  if (["face-detected", "verified"].includes(s)) return "text-emerald-400";
  if (["no-face", "mismatch"].includes(s)) return "text-red-400";
  if (s === "error") return "text-red-500";
  return "text-blue-400";
}

function glowColor(s: FaceStatus) {
  if (["face-detected", "verified"].includes(s)) return "shadow-[0_0_0_3px_rgba(52,211,153,0.4)]";
  if (["no-face", "mismatch", "error"].includes(s)) return "shadow-[0_0_0_3px_rgba(248,113,113,0.4)]";
  if (["scanning", "loading-models", "verifying"].includes(s)) return "shadow-[0_0_0_3px_rgba(96,165,250,0.4)]";
  return "";
}

export default function StudentAttendance() {
  const { token, user } = useAuth();
  const { toast } = useToast();
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const [status, setStatus] = useState<FaceStatus>("idle");
  const [mode, setMode] = useState<Mode>("verify");
  const [modelsLoaded, setModelsLoaded] = useState(false);
  const [hasFaceDescriptor, setHasFaceDescriptor] = useState(false);
  const [storedDescriptor, setStoredDescriptor] = useState<number[] | null>(null);
  const [currentDescriptor, setCurrentDescriptor] = useState<Float32Array | null>(null);
  const [cameraOn, setCameraOn] = useState(false);
  const [checkIns, setCheckIns] = useState<CheckIn[]>([]);
  const [todayRecord, setTodayRecord] = useState<CheckIn | null>(null);
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [marking, setMarking] = useState(false);
  const [faceapi, setFaceapi] = useState<typeof import("face-api.js") | null>(null);

  // Fetch check-in history
  const fetchHistory = useCallback(() => {
    fetch(`${BASE}/api/attendance/check-ins`, { headers: { Authorization: `Bearer ${token}` } })
      .then(r => r.json())
      .then(data => { setCheckIns(data.checkIns ?? []); setTodayRecord(data.todayRecord ?? null); })
      .catch(() => {})
      .finally(() => setLoadingHistory(false));
  }, [token]);

  // Fetch user face descriptor status
  const fetchUserInfo = useCallback(() => {
    fetch(`${BASE}/api/auth/me`, { headers: { Authorization: `Bearer ${token}` } })
      .then(r => r.json())
      .then(data => {
        const hasDescriptor = data.hasFaceDescriptor === true;
        setHasFaceDescriptor(hasDescriptor);
        setMode(hasDescriptor ? "verify" : "register");
      })
      .catch(() => {});
  }, [token]);

  // Fetch stored face descriptor from backend
  const fetchDescriptor = useCallback(async () => {
    const r = await fetch(`${BASE}/api/auth/face-descriptor`, { headers: { Authorization: `Bearer ${token}` } });
    if (!r.ok) return null;
    const d = await r.json();
    return d.faceDescriptor as number[] | null;
  }, [token]);

  useEffect(() => { fetchHistory(); fetchUserInfo(); }, [fetchHistory, fetchUserInfo]);

  // Load face-api.js models lazily
  const loadModels = useCallback(async () => {
    if (modelsLoaded && faceapi) return faceapi;
    setStatus("loading-models");
    const fa = await import("face-api.js");
    await Promise.all([
      fa.nets.ssdMobilenetv1.loadFromUri(MODEL_URL),
      fa.nets.faceLandmark68Net.loadFromUri(MODEL_URL),
      fa.nets.faceRecognitionNet.loadFromUri(MODEL_URL),
    ]);
    setFaceapi(fa);
    setModelsLoaded(true);
    return fa;
  }, [modelsLoaded, faceapi]);

  // Start camera
  const startCamera = useCallback(async () => {
    try {
      const fa = await loadModels();
      setStatus("requesting-camera");
      const stream = await navigator.mediaDevices.getUserMedia({ video: { width: 640, height: 480, facingMode: "user" } });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setCameraOn(true);

      // If verifying, load stored descriptor
      let stored: number[] | null = null;
      if (mode === "verify") {
        stored = await fetchDescriptor();
        if (stored) setStoredDescriptor(stored);
      }

      setStatus("scanning");

      // Detection loop
      intervalRef.current = setInterval(async () => {
        if (!videoRef.current || !canvasRef.current) return;
        const detections = await fa.detectAllFaces(
          videoRef.current,
          new fa.SsdMobilenetv1Options({ minConfidence: 0.5 })
        ).withFaceLandmarks().withFaceDescriptors();

        // Draw overlays
        const dims = fa.matchDimensions(canvasRef.current, videoRef.current, true);
        const resized = fa.resizeResults(detections, dims);
        const ctx = canvasRef.current.getContext("2d");
        if (ctx) {
          ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
          resized.forEach(d => {
            const box = d.detection.box;
            const color = (status === "verified") ? "#34d399" : "#60a5fa";
            ctx.strokeStyle = color;
            ctx.lineWidth = 2;
            ctx.strokeRect(box.x, box.y, box.width, box.height);
            ctx.fillStyle = color + "22";
            ctx.fillRect(box.x, box.y, box.width, box.height);
          });
        }

        if (detections.length > 0) {
          const desc = detections[0].descriptor;
          setCurrentDescriptor(desc);

          if (mode === "register") {
            setStatus("face-detected");
          } else if (mode === "verify" && stored) {
            // Euclidean distance
            const dist = fa.euclideanDistance(desc, new Float32Array(stored));
            setStatus(dist < 0.55 ? "verified" : "face-detected");
          } else {
            setStatus("face-detected");
          }
        } else {
          setCurrentDescriptor(null);
          setStatus("scanning");
        }
      }, 500);
    } catch (err) {
      console.error(err);
      setStatus("error");
    }
  }, [loadModels, mode, fetchDescriptor, status]);

  // Stop camera
  const stopCamera = useCallback(() => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    if (streamRef.current) { streamRef.current.getTracks().forEach(t => t.stop()); streamRef.current = null; }
    if (canvasRef.current) {
      const ctx = canvasRef.current.getContext("2d");
      ctx?.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
    }
    setCameraOn(false);
    setStatus("idle");
    setCurrentDescriptor(null);
  }, []);

  useEffect(() => () => stopCamera(), [stopCamera]);

  // Register face descriptor
  const registerFace = async () => {
    if (!currentDescriptor) return;
    setStatus("verifying");
    try {
      const r = await fetch(`${BASE}/api/auth/face-descriptor`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ faceDescriptor: Array.from(currentDescriptor) }),
      });
      if (!r.ok) throw new Error("Failed to save");
      toast({ title: "Face registered!", description: "Your face is now saved. You can use it to mark attendance." });
      setHasFaceDescriptor(true);
      setMode("verify");
      stopCamera();
    } catch {
      toast({ title: "Error", description: "Could not save face descriptor", variant: "destructive" });
      setStatus("face-detected");
    }
  };

  // Mark attendance
  const markAttendance = async () => {
    setMarking(true);
    try {
      const r = await fetch(`${BASE}/api/attendance/check-in`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ faceVerified: status === "verified" }),
      });
      const data = await r.json();
      if (data.alreadyMarked) {
        toast({ title: "Already marked", description: "You already checked in today." });
      } else {
        toast({ title: "Attendance marked!", description: `Checked in with face verification ${data.checkIn.faceVerified ? "✓" : "—"}` });
        setTodayRecord(data.checkIn);
        fetchHistory();
      }
      stopCamera();
    } catch {
      toast({ title: "Error", description: "Could not mark attendance", variant: "destructive" });
    } finally {
      setMarking(false);
    }
  };

  const today = new Date().toISOString().slice(0, 10);
  const thisMonth = checkIns.filter(c => c.date.startsWith(today.slice(0, 7)));
  const verifiedCount = checkIns.filter(c => c.faceVerified).length;

  const canMark = (status === "verified" || status === "face-detected") && !todayRecord;
  const canRegister = status === "face-detected" && mode === "register";

  return (
    <AppShell title="Attendance" subtitle="Mark your daily attendance with face verification">
      <div className="p-6 space-y-6 fade-in-up">
        {/* Summary stats */}
        <div className="grid grid-cols-3 gap-4">
          <Card className="card-hover">
            <CardContent className="p-4 flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-emerald-400/10 flex items-center justify-center">
                <CalendarDays className="w-4 h-4 text-emerald-400" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">This Month</p>
                <p className="text-2xl font-black text-emerald-400">{thisMonth.length}</p>
              </div>
            </CardContent>
          </Card>
          <Card className="card-hover">
            <CardContent className="p-4 flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-violet-400/10 flex items-center justify-center">
                <ShieldCheck className="w-4 h-4 text-violet-400" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Face Verified</p>
                <p className="text-2xl font-black text-violet-400">{verifiedCount}</p>
              </div>
            </CardContent>
          </Card>
          <Card className="card-hover">
            <CardContent className="p-4 flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-blue-400/10 flex items-center justify-center">
                <UserCheck className="w-4 h-4 text-blue-400" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Total Days</p>
                <p className="text-2xl font-black text-blue-400">{checkIns.length}</p>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-5 gap-6">
          {/* Camera panel */}
          <div className="xl:col-span-3 space-y-4">
            {/* Today status */}
            {todayRecord && (
              <div className="flex items-center gap-3 p-4 rounded-xl border border-emerald-500/30 bg-emerald-500/5">
                <CheckCircle2 className="w-5 h-5 text-emerald-400 flex-shrink-0" />
                <div>
                  <p className="text-sm font-semibold text-emerald-400">Attendance marked for today</p>
                  <p className="text-xs text-muted-foreground">
                    {new Date(todayRecord.markedAt).toLocaleTimeString("en", { hour: "2-digit", minute: "2-digit" })}
                    {todayRecord.faceVerified && " · Face verified ✓"}
                  </p>
                </div>
              </div>
            )}

            {/* Mode selector */}
            {!cameraOn && (
              <div className="flex gap-2">
                <button
                  onClick={() => setMode("verify")}
                  className={cn("flex-1 py-2 px-3 rounded-lg text-sm font-semibold border transition-all",
                    mode === "verify" ? "bg-primary/15 border-primary/50 text-primary" : "border-border text-muted-foreground hover:bg-muted/30"
                  )}
                >
                  Verify & Mark Attendance
                </button>
                <button
                  onClick={() => setMode("register")}
                  className={cn("flex-1 py-2 px-3 rounded-lg text-sm font-semibold border transition-all",
                    mode === "register" ? "bg-accent/15 border-accent/50 text-accent" : "border-border text-muted-foreground hover:bg-muted/30"
                  )}
                >
                  {hasFaceDescriptor ? "Re-register Face" : "Register Face (First Time)"}
                </button>
              </div>
            )}

            {/* Camera box */}
            <Card>
              <CardContent className="p-4">
                <div className={cn(
                  "relative w-full rounded-2xl overflow-hidden bg-black/40 transition-all duration-300",
                  "aspect-video",
                  glowColor(status)
                )}>
                  <video
                    ref={videoRef}
                    muted
                    playsInline
                    className={cn("w-full h-full object-cover", !cameraOn && "opacity-0")}
                  />
                  <canvas
                    ref={canvasRef}
                    className="absolute inset-0 w-full h-full"
                  />

                  {/* Idle overlay */}
                  {!cameraOn && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center gap-4">
                      <div className="w-20 h-20 rounded-full bg-primary/10 border-2 border-primary/30 flex items-center justify-center">
                        <Camera className="w-9 h-9 text-primary/60" />
                      </div>
                      <p className="text-sm text-muted-foreground font-medium">Camera is off</p>
                    </div>
                  )}

                  {/* Loading overlay */}
                  {(status === "loading-models" || status === "requesting-camera") && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-black/50">
                      <Loader2 className="w-8 h-8 text-blue-400 animate-spin" />
                      <p className="text-sm text-blue-300 font-medium">{statusLabel(status)}</p>
                    </div>
                  )}

                  {/* Corner scan lines when active */}
                  {cameraOn && status !== "loading-models" && status !== "requesting-camera" && (
                    <>
                      <div className="absolute top-3 left-3 w-6 h-6 border-t-2 border-l-2 border-blue-400/60 rounded-tl" />
                      <div className="absolute top-3 right-3 w-6 h-6 border-t-2 border-r-2 border-blue-400/60 rounded-tr" />
                      <div className="absolute bottom-3 left-3 w-6 h-6 border-b-2 border-l-2 border-blue-400/60 rounded-bl" />
                      <div className="absolute bottom-3 right-3 w-6 h-6 border-b-2 border-r-2 border-blue-400/60 rounded-br" />
                    </>
                  )}
                </div>

                {/* Status indicator */}
                <div className="mt-3 flex items-center gap-2">
                  <div className={cn(
                    "w-2 h-2 rounded-full flex-shrink-0",
                    status === "verified" || status === "face-detected" ? "bg-emerald-400 animate-pulse" :
                    status === "no-face" || status === "mismatch" || status === "error" ? "bg-red-400" :
                    status === "scanning" ? "bg-blue-400 animate-pulse" : "bg-muted"
                  )} />
                  <span className={cn("text-sm font-medium", statusColor(status))}>{statusLabel(status)}</span>
                  {mode === "verify" && status === "face-detected" && hasFaceDescriptor && (
                    <span className="text-xs text-muted-foreground ml-auto">Comparing with stored face…</span>
                  )}
                </div>

                {/* Hint for no descriptor */}
                {!hasFaceDescriptor && !cameraOn && (
                  <div className="mt-3 p-3 rounded-lg border border-amber-500/30 bg-amber-500/5 flex gap-2 items-start">
                    <AlertCircle className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
                    <p className="text-xs text-amber-300">No face registered yet. Switch to "Register Face" mode to set up facial recognition for attendance.</p>
                  </div>
                )}

                {/* Action buttons */}
                <div className="mt-4 flex gap-3">
                  {!cameraOn ? (
                    <Button className="flex-1" onClick={startCamera} disabled={status === "loading-models"}>
                      <Camera className="w-4 h-4 mr-2" />
                      {mode === "register" ? "Start Camera & Register Face" : "Open Camera & Verify"}
                    </Button>
                  ) : (
                    <>
                      <Button variant="outline" onClick={stopCamera} className="flex-shrink-0">
                        <CameraOff className="w-4 h-4 mr-1.5" />Stop
                      </Button>

                      {mode === "register" && (
                        <Button
                          className="flex-1 bg-accent hover:bg-accent/80"
                          disabled={!canRegister}
                          onClick={registerFace}
                        >
                          <Scan className="w-4 h-4 mr-2" />
                          Register My Face
                        </Button>
                      )}

                      {mode === "verify" && (
                        <Button
                          className="flex-1"
                          disabled={!canMark || marking}
                          onClick={markAttendance}
                        >
                          {marking ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <UserCheck className="w-4 h-4 mr-2" />}
                          {todayRecord ? "Already Marked" : status === "verified" ? "Mark Attendance ✓" : "Mark Attendance"}
                        </Button>
                      )}
                    </>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* How it works */}
            <Card>
              <CardContent className="p-4 space-y-2">
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">How it works</p>
                {[
                  { n: "1", text: "Register your face once using the \"Register Face\" mode" },
                  { n: "2", text: "Each day, open camera — AI detects and verifies your face" },
                  { n: "3", text: "Once verified (green status), click Mark Attendance" },
                  { n: "4", text: "Your attendance is recorded with facial verification proof" },
                ].map(step => (
                  <div key={step.n} className="flex items-start gap-3">
                    <span className="w-5 h-5 rounded-full bg-primary/20 text-primary text-[11px] font-bold flex items-center justify-center flex-shrink-0 mt-0.5">{step.n}</span>
                    <p className="text-xs text-muted-foreground">{step.text}</p>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>

          {/* History panel */}
          <div className="xl:col-span-2">
            <Card className="h-full">
              <CardHeader className="pb-3 flex flex-row items-center justify-between">
                <CardTitle className="text-sm font-semibold flex items-center gap-2">
                  <CalendarDays className="w-4 h-4 text-primary" />Attendance History
                </CardTitle>
                <button onClick={fetchHistory} className="text-muted-foreground hover:text-foreground transition-colors">
                  <RefreshCw className="w-3.5 h-3.5" />
                </button>
              </CardHeader>
              <CardContent className="p-0">
                {loadingHistory ? (
                  <div className="p-4 space-y-2">
                    {[...Array(6)].map((_, i) => <div key={i} className="h-12 shimmer rounded-lg" />)}
                  </div>
                ) : checkIns.length === 0 ? (
                  <div className="p-10 text-center">
                    <CalendarDays className="w-9 h-9 text-muted-foreground/30 mx-auto mb-3" />
                    <p className="text-sm text-muted-foreground">No attendance records yet</p>
                  </div>
                ) : (
                  <div className="divide-y divide-border max-h-[500px] overflow-y-auto">
                    {checkIns.map(c => {
                      const isToday = c.date === today;
                      return (
                        <div key={c.id} className={cn(
                          "flex items-center gap-3 px-4 py-3 transition-colors hover:bg-muted/10",
                          isToday && "bg-emerald-500/5"
                        )}>
                          <div className={cn(
                            "w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0",
                            c.faceVerified ? "bg-emerald-400/10" : "bg-blue-400/10"
                          )}>
                            {c.faceVerified
                              ? <ShieldCheck className="w-4 h-4 text-emerald-400" />
                              : <CheckCircle2 className="w-4 h-4 text-blue-400" />}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium">
                              {new Date(c.date + "T12:00:00").toLocaleDateString("en", { weekday: "short", month: "short", day: "numeric" })}
                              {isToday && <span className="ml-2 text-[10px] bg-emerald-400/15 text-emerald-400 px-1.5 py-0.5 rounded-full font-bold">Today</span>}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {new Date(c.markedAt).toLocaleTimeString("en", { hour: "2-digit", minute: "2-digit" })}
                              {c.faceVerified && " · Face verified"}
                            </p>
                          </div>
                          <Badge variant="outline" className={cn(
                            "text-[10px]",
                            c.faceVerified ? "border-emerald-400/30 text-emerald-400" : "border-blue-400/30 text-blue-400"
                          )}>
                            {c.faceVerified ? "Verified" : "Manual"}
                          </Badge>
                        </div>
                      );
                    })}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
