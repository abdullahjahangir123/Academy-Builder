import { useState, useEffect, useRef, useCallback } from "react";
import { Send, Loader2, MessageSquare, Trash2 } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

interface ChatMessage {
  id: number;
  roomId: number;
  userId: number;
  userName: string;
  userRole: string;
  content: string;
  createdAt: string;
}

interface Props {
  roomId: number;
}

const roleColor = (role: string) => {
  if (role === "super_admin") return "from-blue-600 to-blue-700";
  if (role === "room_admin") return "from-violet-600 to-violet-700";
  return "from-emerald-600 to-emerald-700";
};

const roleBadge = (role: string) => {
  if (role === "super_admin") return { label: "Admin", cls: "bg-blue-500/20 text-blue-300" };
  if (role === "room_admin") return { label: "Teacher", cls: "bg-violet-500/20 text-violet-300" };
  return { label: "Student", cls: "bg-emerald-500/20 text-emerald-300" };
};

function formatTime(dateStr: string) {
  const d = new Date(dateStr);
  return d.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: true });
}

export default function RoomChat({ roomId }: Props) {
  const { user, token } = useAuth();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [loading, setLoading] = useState(true);
  const bottomRef = useRef<HTMLDivElement>(null);
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const fetchMessages = useCallback(async () => {
    try {
      const res = await fetch(`${BASE}/api/chat/${roomId}?limit=100`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setMessages(data);
      }
    } finally {
      setLoading(false);
    }
  }, [roomId, token]);

  useEffect(() => {
    fetchMessages();
    pollRef.current = setInterval(fetchMessages, 3000);
    return () => { if (pollRef.current) clearInterval(pollRef.current); };
  }, [fetchMessages]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || sending) return;
    setSending(true);
    try {
      const res = await fetch(`${BASE}/api/chat/${roomId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ content: input.trim() }),
      });
      if (res.ok) {
        setInput("");
        await fetchMessages();
      }
    } finally {
      setSending(false);
    }
  };

  const deleteMessage = async (id: number) => {
    await fetch(`${BASE}/api/chat/${roomId}/${id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });
    setMessages((prev) => prev.filter((m) => m.id !== id));
  };

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <Loader2 className="w-6 h-6 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3 min-h-0">
        {messages.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full gap-3 text-muted-foreground">
            <MessageSquare className="w-10 h-10 opacity-30" />
            <p className="text-sm">No messages yet. Start the conversation!</p>
          </div>
        )}
        {messages.map((msg) => {
          const isMe = msg.userId === user?.id;
          const badge = roleBadge(msg.userRole);
          return (
            <div key={msg.id} className={cn("flex gap-3 group", isMe ? "flex-row-reverse" : "")}>
              <div className={cn("w-8 h-8 rounded-full bg-gradient-to-br flex items-center justify-center text-white text-xs font-bold flex-shrink-0 mt-0.5", roleColor(msg.userRole))}>
                {msg.userName[0]?.toUpperCase()}
              </div>
              <div className={cn("max-w-[70%]", isMe ? "items-end" : "items-start", "flex flex-col gap-1")}>
                <div className={cn("flex items-center gap-2", isMe ? "flex-row-reverse" : "")}>
                  <span className="text-xs font-semibold">{isMe ? "You" : msg.userName}</span>
                  <span className={cn("text-[10px] font-semibold px-1.5 py-0.5 rounded-full", badge.cls)}>{badge.label}</span>
                  <span className="text-[10px] text-muted-foreground">{formatTime(msg.createdAt)}</span>
                </div>
                <div className={cn(
                  "px-3.5 py-2.5 rounded-2xl text-sm leading-relaxed break-words",
                  isMe
                    ? "bg-primary text-white rounded-tr-sm"
                    : "bg-white/5 border border-white/8 rounded-tl-sm"
                )}>
                  {msg.content}
                </div>
              </div>
              {(isMe || user?.role === "super_admin" || user?.role === "room_admin") && (
                <button
                  onClick={() => deleteMessage(msg.id)}
                  className="opacity-0 group-hover:opacity-100 transition-opacity self-center text-muted-foreground hover:text-destructive mt-4"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          );
        })}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="p-4 border-t border-border">
        <form onSubmit={sendMessage} className="flex gap-2">
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type a message…"
            className="flex-1 h-10"
            disabled={sending}
            maxLength={1000}
          />
          <Button type="submit" size="icon" disabled={!input.trim() || sending} className="h-10 w-10 flex-shrink-0">
            {sending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
          </Button>
        </form>
      </div>
    </div>
  );
}
