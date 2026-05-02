import { useEffect, useState } from "react";
import { ArrowLeft, CheckCircle2, XCircle, ArrowRight, Trophy, RotateCcw, Sparkles } from "lucide-react";
import { useLocation, useParams } from "wouter";
import { AppShell } from "@/components/layout/AppShell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";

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
  const progress = quiz ? ((currentQ + (selected !== null ? 1 : 0)) / quiz.questions.length) * 100 : 0;
  const score = quiz ? answers.filter((a, i) => a === quiz.questions[i].correctIndex).length : 0;
  const percentage = quiz ? Math.round((score / quiz.questions.length) * 100) : 0;

  const handleAnswer = (optionIdx: number) => {
    if (selected !== null) return;
    setSelected(optionIdx);
  };

  const handleNext = () => {
    if (selected === null || !quiz) return;
    const newAnswers = [...answers, selected];
    setAnswers(newAnswers);
    setSelected(null);

    if (currentQ + 1 >= quiz.questions.length) {
      submitQuiz(newAnswers);
    } else {
      setCurrentQ(currentQ + 1);
    }
  };

  const submitQuiz = async (finalAnswers: number[]) => {
    if (submitted || !quiz) return;
    setSubmitted(true);
    const res = await fetch(`${BASE}/api/quizzes/${id}/submit`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ answers: finalAnswers }),
    });
    if (res.ok) toast({ title: "Quiz submitted!" });
    setShowResult(true);
  };

  const restart = () => {
    setCurrentQ(0); setSelected(null); setAnswers([]); setShowResult(false); setSubmitted(false);
  };

  if (loading) return <AppShell><div className="p-6"><div className="h-64 bg-card rounded-xl animate-pulse" /></div></AppShell>;
  if (!quiz) return <AppShell><div className="p-6 text-center text-muted-foreground">Quiz not found</div></AppShell>;

  if (showResult) {
    const passed = percentage >= 70;
    return (
      <AppShell>
        <div className="p-6 max-w-lg mx-auto space-y-6">
          <div className="text-center space-y-4">
            <div className={`w-20 h-20 rounded-full mx-auto flex items-center justify-center ${passed ? "bg-chart-3/20" : "bg-destructive/20"}`}>
              {passed ? <Trophy className="w-10 h-10 text-chart-3" /> : <XCircle className="w-10 h-10 text-destructive" />}
            </div>
            <div>
              <h1 className="text-3xl font-black">{percentage}%</h1>
              <p className={`text-lg font-semibold ${passed ? "text-chart-3" : "text-destructive"}`}>{passed ? "Excellent Work!" : "Keep Practicing!"}</p>
              <p className="text-sm text-muted-foreground mt-1">{score} out of {quiz.questions.length} correct</p>
            </div>
            <Progress value={percentage} className="h-3" />
          </div>

          <div className="space-y-3">
            {quiz.questions.map((q, i) => {
              const correct = answers[i] === q.correctIndex;
              return (
                <Card key={i} className={`border ${correct ? "border-chart-3/30" : "border-destructive/30"}`}>
                  <CardContent className="p-4 space-y-2">
                    <div className="flex items-start gap-2">
                      {correct ? <CheckCircle2 className="w-4 h-4 text-chart-3 flex-shrink-0 mt-0.5" /> : <XCircle className="w-4 h-4 text-destructive flex-shrink-0 mt-0.5" />}
                      <p className="text-sm font-medium">{q.question}</p>
                    </div>
                    {!correct && (
                      <div className="ml-6 space-y-1">
                        <p className="text-xs text-destructive">Your answer: <span className="font-medium">{q.options[answers[i]]}</span></p>
                        <p className="text-xs text-chart-3">Correct: <span className="font-medium">{q.options[q.correctIndex]}</span></p>
                      </div>
                    )}
                    <p className="ml-6 text-xs text-muted-foreground bg-muted/30 rounded p-2">{q.explanation}</p>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          <div className="flex gap-2">
            <Button variant="outline" className="flex-1" onClick={restart}>
              <RotateCcw className="w-4 h-4 mr-2" />Retake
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
    <AppShell>
      <div className="p-6 max-w-lg mx-auto space-y-6">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="sm" onClick={() => setLocation(-1 as unknown as string)}>
            <ArrowLeft className="w-4 h-4 mr-1" />Back
          </Button>
          <div className="flex-1">
            <p className="text-sm font-medium">{quiz.title}</p>
            <Progress value={progress} className="h-1.5 mt-1" />
          </div>
          <Badge variant="outline" className="text-xs">{currentQ + 1}/{quiz.questions.length}</Badge>
        </div>

        {question && (
          <Card>
            <CardHeader>
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <Sparkles className="w-4 h-4 text-primary" />
                </div>
                <CardTitle className="text-base leading-snug">{question.question}</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-2">
              {question.options.map((option, i) => {
                let style = "border-border hover:border-primary/40 hover:bg-primary/5";
                if (selected !== null) {
                  if (i === question.correctIndex) style = "border-chart-3/60 bg-chart-3/10 text-chart-3";
                  else if (i === selected && selected !== question.correctIndex) style = "border-destructive/60 bg-destructive/10 text-destructive";
                  else style = "border-border opacity-50";
                } else if (selected === i) style = "border-primary bg-primary/10";

                return (
                  <button
                    key={i}
                    className={`w-full text-left p-3.5 rounded-lg border transition-all ${style} ${selected !== null ? "cursor-default" : "cursor-pointer"}`}
                    onClick={() => handleAnswer(i)}
                  >
                    <div className="flex items-center gap-3">
                      <span className={`w-7 h-7 rounded-full border flex items-center justify-center text-xs font-bold flex-shrink-0 ${selected !== null && i === question.correctIndex ? "border-chart-3 text-chart-3" : selected !== null && i === selected && selected !== question.correctIndex ? "border-destructive text-destructive" : "border-border"}`}>
                        {selected !== null && i === question.correctIndex ? <CheckCircle2 className="w-4 h-4" /> : selected !== null && i === selected ? <XCircle className="w-4 h-4" /> : String.fromCharCode(65 + i)}
                      </span>
                      <span className="text-sm">{option}</span>
                    </div>
                  </button>
                );
              })}

              {selected !== null && (
                <div className="p-3 rounded-lg bg-muted/40 border border-border mt-2">
                  <p className="text-xs text-muted-foreground"><span className="font-medium text-foreground">Explanation: </span>{question.explanation}</p>
                </div>
              )}

              <Button
                className="w-full mt-2"
                disabled={selected === null}
                onClick={handleNext}
              >
                {currentQ + 1 >= quiz.questions.length ? "Submit Quiz" : "Next Question"}
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </AppShell>
  );
}
