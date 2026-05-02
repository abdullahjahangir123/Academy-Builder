import { Sidebar } from "./Sidebar";
import { useAuth } from "@/contexts/AuthContext";
import { Bell } from "lucide-react";

interface AppShellProps {
  children: React.ReactNode;
  title?: string;
  subtitle?: string;
  actions?: React.ReactNode;
}

export function AppShell({ children, title, subtitle, actions }: AppShellProps) {
  const { user } = useAuth();

  return (
    <div className="flex h-screen bg-background overflow-hidden">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top header */}
        <header className="h-14 border-b border-border bg-background/80 backdrop-blur-sm flex items-center px-6 gap-4 flex-shrink-0">
          {title && (
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-sm truncate">{title}</p>
              {subtitle && <p className="text-xs text-muted-foreground truncate">{subtitle}</p>}
            </div>
          )}
          {!title && <div className="flex-1" />}
          {actions && <div className="flex items-center gap-2">{actions}</div>}
          <button className="relative w-8 h-8 rounded-lg border border-border flex items-center justify-center hover:bg-muted/50 transition-colors">
            <Bell className="w-3.5 h-3.5 text-muted-foreground" />
            <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-destructive" />
          </button>
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-white font-bold text-xs uppercase">
            {user?.name?.slice(0, 2) ?? "?"}
          </div>
        </header>
        <main className="flex-1 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
}

export default AppShell;
