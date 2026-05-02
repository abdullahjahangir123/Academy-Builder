import { useState, useEffect } from "react";
import { MessageSquare, Loader2 } from "lucide-react";
import AppShell from "@/components/layout/AppShell";
import RoomChat from "@/components/chat/RoomChat";
import { useAuth } from "@/contexts/AuthContext";

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

export default function RoomAdminChat() {
  const { user, token } = useAuth();
  const [roomId, setRoomId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user?.roomId) {
      setRoomId(user.roomId);
      setLoading(false);
    } else {
      fetch(`${BASE}/api/dashboard/room-admin`, {
        headers: { Authorization: `Bearer ${token}` },
      })
        .then((r) => r.json())
        .then((data) => {
          if (data?.room?.id) setRoomId(data.room.id);
        })
        .finally(() => setLoading(false));
    }
  }, [user, token]);

  return (
    <AppShell title="Room Chat" subtitle="Real-time conversation with your students">
      <div className="glass rounded-2xl overflow-hidden" style={{ height: "calc(100vh - 200px)" }}>
        {loading ? (
          <div className="flex items-center justify-center h-full">
            <Loader2 className="w-6 h-6 animate-spin text-primary" />
          </div>
        ) : !roomId ? (
          <div className="flex flex-col items-center justify-center h-full gap-3 text-muted-foreground">
            <MessageSquare className="w-10 h-10 opacity-30" />
            <p className="text-sm">No room assigned yet.</p>
          </div>
        ) : (
          <RoomChat roomId={roomId} />
        )}
      </div>
    </AppShell>
  );
}
