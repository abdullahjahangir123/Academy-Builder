import { useState, useRef, useEffect } from "react";
import { Send, Bot, User, Loader2, Sparkles, BookOpen, Brain, Lightbulb, Zap } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/contexts/AuthContext";

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");
interface Message { role: "user" | "assistant"; content: string; ts: number; }

const starterPrompts = [
  { icon: BookOpen, text: "Explain React hooks to me" },
  { icon: Brain, text: "What is machine learning?" },
  { icon: Lightbulb, text: "Help me understand async/await" },
  { icon: Sparkles, text: "Quiz me on Python basics" },
];

export default function AITutor() {
  const { token } = useAuth();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [conversationId, setConversationId] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const sendMessage = async (text?: string) => {
    const content = text ?? input.trim();
    if (!content || loading) return;
    const userMsg: Message = { role: "user", content, ts: Date.now() };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);
    try {
      const res = await fetch(`${BASE}/api/ai/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ message: content, conversationId }),
      });
      const data = await res.json();
      if (res.ok) {
        setConversationId(data.conversationId);
        setMessages((prev) => [...prev, { role: "assistant", content: data.reply ?? data.response ?? "I couldn't generate a response.", ts: Date.now() }]);
      } else {
        setMessages((prev) => [...prev, { role: "assistant", content: `Sorry, I encountered an error: ${data.error ?? "Unknown error"}`, ts: Date.now() }]);
      }
    } catch {
      setMessages((prev) => [...prev, { role: "assistant", content: "Connection error. Please try again.", ts: Date.now() }]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(); }
  };

  return (
    <AppShell title="AI Study Tutor" subtitle="Powered by Claude · Ask anything about your courses">
      <div className="flex flex-col h-[calc(100vh-56px)] p-6 gap-4">
        <Card className="flex-1 flex flex-col overflow-hidden">
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center gap-8 py-8">
                <div className="text-center space-y-3">
                  <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-accent/30 to-accent/10 flex items-center justify-center mx-auto border border-accent/20 glow-accent">
                    <Brain className="w-10 h-10 text-accent" />
                  </div>
                  <div>
                    <h2 className="font-bold text-xl">How can I help you learn today?</h2>
                    <p className="text-sm text-muted-foreground mt-1 max-w-sm">Ask me anything — explanations, examples, quiz practice, or deep dives into any topic.</p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2.5 w-full max-w-md">
                  {starterPrompts.map(({ icon: Icon, text }) => (
                    <button
                      key={text}
                      onClick={() => sendMessage(text)}
                      className="flex items-center gap-2.5 p-3.5 rounded-xl border border-border hover:border-primary/40 hover:bg-primary/5 transition-all text-left text-sm font-medium group"
                    >
                      <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0 group-hover:bg-primary/20 transition-colors">
                        <Icon className="w-4 h-4 text-primary" />
                      </div>
                      <span className="line-clamp-2 text-xs leading-relaxed">{text}</span>
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <>
                {messages.map((msg, i) => (
                  <div key={i} className={`flex gap-3 ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                    {msg.role === "assistant" && (
                      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-accent/30 to-accent/10 flex items-center justify-center flex-shrink-0 mt-1 border border-accent/20">
                        <Bot className="w-4 h-4 text-accent" />
                      </div>
                    )}
                    <div className={`max-w-[75%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                      msg.role === "user"
                        ? "bg-gradient-to-br from-primary to-primary/80 text-primary-foreground rounded-tr-sm"
                        : "bg-card border border-border rounded-tl-sm"
                    }`}>
                      <p className="whitespace-pre-wrap">{msg.content}</p>
                      <p className="text-[10px] opacity-40 mt-1.5">
                        {new Date(msg.ts).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                      </p>
                    </div>
                    {msg.role === "user" && (
                      <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0 mt-1">
                        <User className="w-4 h-4 text-primary" />
                      </div>
                    )}
                  </div>
                ))}
                {loading && (
                  <div className="flex gap-3 justify-start">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-accent/30 to-accent/10 flex items-center justify-center flex-shrink-0 border border-accent/20">
                      <Bot className="w-4 h-4 text-accent" />
                    </div>
                    <div className="bg-card border border-border rounded-2xl rounded-tl-sm px-4 py-3">
                      <div className="flex items-center gap-1.5">
                        {[0, 150, 300].map((delay) => (
                          <div key={delay} className="w-2 h-2 rounded-full bg-accent animate-bounce" style={{ animationDelay: `${delay}ms` }} />
                        ))}
                      </div>
                    </div>
                  </div>
                )}
                <div ref={bottomRef} />
              </>
            )}
          </div>

          <div className="p-4 border-t border-border flex-shrink-0 bg-card/50">
            <div className="flex items-end gap-2">
              <div className="flex-1 relative">
                <Textarea
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Ask your AI tutor anything… (Enter to send, Shift+Enter for new line)"
                  className="min-h-[44px] max-h-32 resize-none pr-4"
                  rows={1}
                />
              </div>
              <Button
                onClick={() => sendMessage()}
                disabled={!input.trim() || loading}
                className="h-11 w-11 p-0 flex-shrink-0"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
              </Button>
            </div>
            {messages.length === 0 && (
              <p className="text-[10px] text-muted-foreground/50 text-center mt-2">
                AI responses are for educational purposes. Always verify important information.
              </p>
            )}
          </div>
        </Card>
      </div>
    </AppShell>
  );
}
