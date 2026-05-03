import { Switch, Route, Router as WouterRouter, Redirect } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import { setAuthTokenGetter } from "@workspace/api-client-react";

// Wire up JWT so every generated API hook sends Authorization: Bearer <token>
setAuthTokenGetter(() => localStorage.getItem("aa_token"));

import LoginPage from "@/pages/login";
import NotFound from "@/pages/not-found";
import ProfilePage from "@/pages/profile";

import AdminDashboard from "@/pages/admin/dashboard";
import AdminRooms from "@/pages/admin/rooms";
import AdminUsers from "@/pages/admin/users";
import AdminLeaderboard from "@/pages/admin/leaderboard";
import AdminAuditLogs from "@/pages/admin/audit-logs";

import RoomAdminDashboard from "@/pages/room-admin/dashboard";
import RoomAdminCourses from "@/pages/room-admin/courses";
import CourseDetail from "@/pages/room-admin/course-detail";
import RoomAdminMeetings from "@/pages/room-admin/meetings";
import RoomAdminStudents from "@/pages/room-admin/students";
import RoomAdminAttendance from "@/pages/room-admin/attendance";
import RoomAdminChat from "@/pages/room-admin/chat";
import RoomAdminAnnouncements from "@/pages/room-admin/announcements";
import RoomAdminPolls from "@/pages/room-admin/polls";

import StudentDashboard from "@/pages/student/dashboard";
import StudentCourses from "@/pages/student/courses";
import StudentCourseDetail from "@/pages/student/course-detail";
import StudentMeetings from "@/pages/student/meetings";
import StudentLeaderboard from "@/pages/student/leaderboard";
import StudentReferral from "@/pages/student/referral";
import AITutor from "@/pages/student/ai-tutor";
import StudentQuiz from "@/pages/student/quiz";
import StudentChat from "@/pages/student/chat";
import StudentAnnouncements from "@/pages/student/announcements";
import StudentPolls from "@/pages/student/polls";
import StudentAttendance from "@/pages/student/attendance";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: 30_000,
    },
  },
});

function ProtectedRoute({ children, allowedRoles }: { children: React.ReactNode; allowedRoles?: string[] }) {
  const { user, token, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
          <p className="text-sm text-muted-foreground">Loading…</p>
        </div>
      </div>
    );
  }

  if (!token || !user) return <Redirect to="/login" />;
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    if (user.role === "super_admin") return <Redirect to="/admin" />;
    if (user.role === "room_admin") return <Redirect to="/room-admin" />;
    return <Redirect to="/student" />;
  }

  return <>{children}</>;
}

function AppRoutes() {
  const { user, token } = useAuth();

  const defaultRedirect = () => {
    if (!token || !user) return "/login";
    if (user.role === "super_admin") return "/admin";
    if (user.role === "room_admin") return "/room-admin";
    return "/student";
  };

  return (
    <Switch>
      <Route path="/login" component={LoginPage} />

      {/* Profile — all authenticated roles */}
      <Route path="/profile">
        <ProtectedRoute><ProfilePage /></ProtectedRoute>
      </Route>

      {/* Super Admin */}
      <Route path="/admin">
        <ProtectedRoute allowedRoles={["super_admin"]}><AdminDashboard /></ProtectedRoute>
      </Route>
      <Route path="/admin/rooms">
        <ProtectedRoute allowedRoles={["super_admin"]}><AdminRooms /></ProtectedRoute>
      </Route>
      <Route path="/admin/users">
        <ProtectedRoute allowedRoles={["super_admin"]}><AdminUsers /></ProtectedRoute>
      </Route>
      <Route path="/admin/referrals">
        <ProtectedRoute allowedRoles={["super_admin"]}><AdminLeaderboard /></ProtectedRoute>
      </Route>
      <Route path="/admin/audit-logs">
        <ProtectedRoute allowedRoles={["super_admin"]}><AdminAuditLogs /></ProtectedRoute>
      </Route>

      {/* Room Admin */}
      <Route path="/room-admin">
        <ProtectedRoute allowedRoles={["room_admin"]}><RoomAdminDashboard /></ProtectedRoute>
      </Route>
      <Route path="/room-admin/courses/:id">
        {() => <ProtectedRoute allowedRoles={["room_admin"]}><CourseDetail /></ProtectedRoute>}
      </Route>
      <Route path="/room-admin/courses">
        <ProtectedRoute allowedRoles={["room_admin"]}><RoomAdminCourses /></ProtectedRoute>
      </Route>
      <Route path="/room-admin/meetings">
        <ProtectedRoute allowedRoles={["room_admin"]}><RoomAdminMeetings /></ProtectedRoute>
      </Route>
      <Route path="/room-admin/students">
        <ProtectedRoute allowedRoles={["room_admin"]}><RoomAdminStudents /></ProtectedRoute>
      </Route>
      <Route path="/room-admin/attendance">
        <ProtectedRoute allowedRoles={["room_admin"]}><RoomAdminAttendance /></ProtectedRoute>
      </Route>
      <Route path="/room-admin/chat">
        <ProtectedRoute allowedRoles={["room_admin"]}><RoomAdminChat /></ProtectedRoute>
      </Route>
      <Route path="/room-admin/announcements">
        <ProtectedRoute allowedRoles={["room_admin"]}><RoomAdminAnnouncements /></ProtectedRoute>
      </Route>
      <Route path="/room-admin/polls">
        <ProtectedRoute allowedRoles={["room_admin"]}><RoomAdminPolls /></ProtectedRoute>
      </Route>

      {/* Student */}
      <Route path="/student">
        <ProtectedRoute allowedRoles={["student"]}><StudentDashboard /></ProtectedRoute>
      </Route>
      <Route path="/student/courses/:id">
        {() => <ProtectedRoute allowedRoles={["student"]}><StudentCourseDetail /></ProtectedRoute>}
      </Route>
      <Route path="/student/courses">
        <ProtectedRoute allowedRoles={["student"]}><StudentCourses /></ProtectedRoute>
      </Route>
      <Route path="/student/meetings">
        <ProtectedRoute allowedRoles={["student"]}><StudentMeetings /></ProtectedRoute>
      </Route>
      <Route path="/student/attendance">
        <ProtectedRoute allowedRoles={["student"]}><StudentAttendance /></ProtectedRoute>
      </Route>
      <Route path="/student/leaderboard">
        <ProtectedRoute allowedRoles={["student"]}><StudentLeaderboard /></ProtectedRoute>
      </Route>
      <Route path="/student/referral">
        <ProtectedRoute allowedRoles={["student"]}><StudentReferral /></ProtectedRoute>
      </Route>
      <Route path="/student/ai-tutor">
        <ProtectedRoute allowedRoles={["student"]}><AITutor /></ProtectedRoute>
      </Route>
      <Route path="/student/quiz/:id">
        {() => <ProtectedRoute allowedRoles={["student"]}><StudentQuiz /></ProtectedRoute>}
      </Route>
      <Route path="/student/chat">
        <ProtectedRoute allowedRoles={["student"]}><StudentChat /></ProtectedRoute>
      </Route>
      <Route path="/student/announcements">
        <ProtectedRoute allowedRoles={["student"]}><StudentAnnouncements /></ProtectedRoute>
      </Route>
      <Route path="/student/polls">
        <ProtectedRoute allowedRoles={["student"]}><StudentPolls /></ProtectedRoute>
      </Route>

      <Route path="/">
        <Redirect to={defaultRedirect()} />
      </Route>

      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <AuthProvider>
            <AppRoutes />
          </AuthProvider>
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
