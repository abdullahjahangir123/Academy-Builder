import { useEffect, useState } from "react";
import { ArrowLeft, CheckCircle2, XCircle, ArrowRight, Trophy, RotateCcw, Sparkles, Brain } from "lucide-react";
import { useLocation, useParams } from "wouter";
import { AppShell } from "@/components/layout/AppShell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { cn } from "@/lib/utils";

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");
interface Question { question: string; options: string[]; correctIndex: number; explanation: string; }
interface Quiz { id: number; title: string; questions: Question[]; }

export default function StudentQuiz() {
  const { id } = useParams<{ id: string }>();
  const [, setLocation] = useLocation();
  const { token } = useAuth();
  const { toast } = useToast();
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentQ, setCurrentQ] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [answers, setAnswers] = useState<number[]>([]);
  const [showResult, setShowResult] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    fetch(`${BASE}/api/quizzes/${id}`, { headers: { Authorization: `Bearer ${token}` } })
      .then((r) => r.json()).then((d) => setQuiz(d.quiz || d))
      .catch(() => {}).finally(() => setLoading(false));
  }, [id]);

  const question = quiz?.questions?.[currentQ];
  const progress = quiz ? ((currentQ) / quiz.questions.length) * 100 : 0;
  const score = quiz ? answers.filter((a, i) => a === quiz.questions[i].correctIndex).length : 0;
  const percentage = quiz ? Math.round((score / quiz.questions.length) * 100) : 0;

  const handleAnswer = (idx: number) => { if (selected !== null) return; setSelected(idx); };

  const handleNext = () => {
    if (selected === null || !quiz) return;
    const newAnswers = [...answers, selected];
    setAnswers(newAnswers);
    setSelected(null);
    if (currentQ + 1 >= quiz.questions.length) submitQuiz(newAnswers);
    else setCurrentQ(currentQ + 1);
  };

  const submitQuiz = async (finalAnswers: number[]) => {
    if (submitted || !quiz) return;
    setSubmitted(true);
    const res = await fetch(`${BASE}/api/quizzes/${id}/submit`, { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` }, body: JSON.stringify({ answers: finalAnswers }) });
    if (res.ok) toast({ title: "Quiz submitted! Points awarded!" });
    setShowResult(true);
  };

  const restart = () => { setCurrentQ(0); setSelected(null); setAnswers([]); setShowResult(false); setSubmitted(false); };

  if (loading) {
    return (
      <AppShell title="Quiz" subtitle="Loading…">
        <div className="p-6 max-w-xl mx-auto space-y-3">
          {[1,2,3].map((i) => <div key={i} className="h-16 shimmer rounded-xl" />)}
        </div>
      </AppShell>
    );
  }

  if (!quiz) {
    return (
      <AppShell title="Quiz">
        <div className="p-6 text-center py-20">
          <XCircle className="w-12 h-12 text-destructive/50 mx-auto mb-3" />
          <p className="text-muted-foreground">Quiz not found</p>
        </div>
      </AppShell>
    );
  }

  if (showResult) {
    const passed = percentage >= 70;
    return (
      <AppShell title={quiz.title} subtitle="Quiz Results">
        <div className="p-6 max-w-xl mx-auto space-y-6 fade-in-up">
          {/* Score card */}
          <div className={cn("relative overflow-hidden rounded-2xl border p-8 text-center", passed ? "border-emerald-400/30 bg-emerald-400/5" : "border-destructive/30 bg-destructive/5")}>
            <div className={cn("w-20 h-20 rounded-full mx-auto flex items-center justify-center mb-4", passed ? "bg-emerald-400/20" : "bg-destructive/20")}>
              {passed ? <Trophy className="w-10 h-10 text-emerald-400" /> : <XCircle className="w-10 h-10 text-destructive" />}
            </div>
            <p className={cn("text-5xl font-black mb-1", passed ? "text-emerald-400" : "text-destructive")}>{percentage}%</p>
            <p className={cn("text-lg font-bold mb-2", passed ? "text-emerald-400" : "text-destructive")}>{passed ? "Excellent Work! 🎉" : "Keep Practicing!"}</p>
            <p className="text-sm text-muted-foreground">{score} out of {quiz.questions.length} questions correct</p>
            <div className="w-full h-2 bg-muted rounded-full overflow-hidden mt-4">
              <div className={cn("h-full rounded-full transition-all duration-1000", passed ? "bg-gradient-to-r from-emerald-500 to-emerald-400" : "bg-destructive/60")} style={{ width: `${percentage}%` }} />
            </div>
          </div>

          {/* Question review */}
          <div className="space-y-3">
            <p className="text-[11px] font-bold text-muted-foreground uppercase tracking-widest">Question Review</p>
            {quiz.questions.map((q, i) => {
              const correct = answers[i] === q.correctIndex;
              return (
                <Card key={i} className={cn("border", correct ? "border-emerald-400/20 bg-emerald-400/5" : "border-destructive/20 bg-destructive/5")}>
                  <CardContent className="p-4 space-y-2">
                    <div className="flex items-start gap-2">
                      {correct
                        ? <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                        : <XCircle className="w-4 h-4 text-destructive flex-shrink-0 mt-0.5" />}
                      <p className="text-sm font-semibold">{q.question}</p>
                    </div>
                    {!correct && (
                      <div className="ml-6 space-y-1">
                        <p className="text-xs text-destructive">Your answer: <span className="font-medium">{q.options[answers[i]]}</span></p>
                        <p className="text-xs text-emerald-400">Correct: <span className="font-medium">{q.options[q.correctIndex]}</span></p>
                      </div>
                    )}
                    <div className="ml-6 p-2.5 rounded-lg bg-muted/40 border border-border">
                      <p className="text-xs text-muted-foreground"><span className="font-medium text-foreground">Explanation: </span>{q.explanation}</p>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          <div className="flex gap-3">
            <Button variant="outline" className="flex-1 gap-2" onClick={restart}>
              <RotateCcw className="w-4 h-4" />Retake Quiz
            </Button>
            <Button className="flex-1" onClick={() => setLocation(-1 as unknown as string)}>
              Continue Learning
            </Button>
          </div>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell
      title={quiz.title}
      subtitle={`Question ${currentQ + 1} of ${quiz.questions.length}`}
      actions={
        <Button variant="ghost" size="sm" className="gap-1.5" onClick={() => setLocation(-1 as unknown as string)}>
          <ArrowLeft className="w-4 h-4" />Back
        </Button>
      }
    >
      <div className="p-6 max-w-xl mx-auto space-y-5 fade-in-up">
        {/* Progress */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs text-muted-foreground font-medium">Progress</span>
            <Badge variant="outline" className="text-xs">{currentQ + 1} / {quiz.questions.length}</Badge>
          </div>
          <div className="w-full h-1.5 bg-muted rounded-full overflow-hidden">
            <div className="h-full rounded-full bg-gradient-to-r from-primary to-accent transition-all duration-500" style={{ width: `${progress}%` }} />
          </div>
        </div>

        {question && (
          <Card>
            <CardHeader className="pb-4">
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-xl bg-accent/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <Sparkles className="w-4 h-4 text-accent" />
                </div>
                <CardTitle className="text-base leading-snug font-semibold">{question.question}</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-2.5">
              {question.options.map((option, i) => {
                let style = "border-border hover:border-primary/40 hover:bg-primary/5 cursor-pointer";
                if (selected !== null) {
                  if (i === question.correctIndex) style = "border-emerald-400/60 bg-emerald-400/10 text-emerald-400 cursor-default";
                  else if (i === selected && selected !== question.correctIndex) style = "border-destructive/60 bg-destructive/10 text-destructive cursor-default";
                  else style = "border-border opacity-40 cursor-default";
                }

                return (
                  <button
                    key={i}
                    className={cn("w-full text-left p-4 rounded-xl border transition-all duration-150", style)}
                    onClick={() => handleAnswer(i)}
                  >
                    <div className="flex items-center gap-3">
                      <span className={cn("w-8 h-8 rounded-full border-2 flex items-center justify-center text-sm font-black flex-shrink-0 transition-all",
                        selected !== null && i === question.correctIndex ? "border-emerald-400 text-emerald-400 bg-emerald-400/10" :
                        selected !== null && i === selected && selected !== question.correctIndex ? "border-destructive text-destructive" :
                        selected === i ? "border-primary bg-primary text-primary-foreground" : "border-muted-foreground/30 text-muted-foreground"
                      )}>
                        {selected !== null && i === question.correctIndex ? <CheckCircle2 className="w-4 h-4" /> :
                         selected !== null && i === selected && selected !== question.correctIndex ? <XCircle className="w-4 h-4" /> :
                         String.fromCharCode(65 + i)}
                      </span>
                      <span className="text-sm font-medium">{option}</span>
                    </div>
                  </button>
                );
              })}

              {selected !== null && (
                <div className="p-3.5 rounded-xl bg-muted/40 border border-border mt-1">
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    <span className="font-bold text-foreground">Explanation: </span>{question.explanation}
                  </p>
                </div>
              )}

              <Button className="w-full mt-2 gap-2" disabled={selected === null} onClick={handleNext}>
                {currentQ + 1 >= quiz.questions.length ? "Submit Quiz" : "Next Question"}
                <ArrowRight className="w-4 h-4" />
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </AppShell>
  );
}
