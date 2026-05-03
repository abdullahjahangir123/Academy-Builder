import { Switch, Route, Router as WouterRouter, Redirect } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import { setAuthTokenGetter } from "@workspace/api-client-react";

import LoginPage from "@/pages/login";
import NotFound from "@/pages/not-found";
import ProfilePage from "@/pages/profile";
import HomePage from "@/pages/home";
import CoursesPage from "@/pages/courses";
import PublicCourseDetail from "@/pages/course-detail";
import AboutPage from "@/pages/about";
import ContactPage from "@/pages/contact";
import RegisterPage from "@/pages/register";

import AdminDashboard from "@/pages/admin/dashboard";
import AdminRooms from "@/pages/admin/rooms";
import AdminUsers from "@/pages/admin/users";
import AdminLeaderboard from "@/pages/admin/leaderboard";
import AdminAuditLogs from "@/pages/admin/audit-logs";
import InstituteSettings from "@/pages/admin/institute-settings";
import AdminInquiries from "@/pages/admin/inquiries";
import WebsiteCMSDashboard from "@/pages/admin/website/index";
import WebsiteCoursesAdmin from "@/pages/admin/website/courses";
import HomepageEditor from "@/pages/admin/website/homepage";
import AboutEditor from "@/pages/admin/website/about";
import ThemeEditor from "@/pages/admin/website/theme";

import RoomAdminDashboard from "@/pages/room-admin/dashboard";
import RoomAdminCourses from "@/pages/room-admin/courses";
import RoomAdminCourseDetail from "@/pages/room-admin/course-detail";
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

import FloatingChatbot from "@/components/chatbot/FloatingChatbot";

setAuthTokenGetter(() => localStorage.getItem("aa_token"));

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: 1, staleTime: 30000 } },
});

function ProtectedRoute({
  children,
  allowedRoles,
}: {
  children: React.ReactNode;
  allowedRoles?: string[];
}) {
  const { user, token, isLoading } = useAuth();
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }
  if (!token || !user) return <Redirect to="/login" />;
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    const dest =
      user.role === "super_admin"
        ? "/admin"
        : user.role === "room_admin"
        ? "/room-admin"
        : "/student";
    return <Redirect to={dest} />;
  }
  return <>{children}</>;
}

function AppRoutes() {
  const { user, token } = useAuth();

  const defaultDest =
    !token || !user
      ? "/"
      : user.role === "super_admin"
      ? "/admin"
      : user.role === "room_admin"
      ? "/room-admin"
      : "/student";

  return (
    <Switch>
      {/* ── Public pages ── */}
      <Route path="/" component={HomePage} />
      <Route path="/courses" component={CoursesPage} />
      <Route path="/courses/:slug" component={PublicCourseDetail} />
      <Route path="/about" component={AboutPage} />
      <Route path="/contact" component={ContactPage} />
      <Route path="/login" component={LoginPage} />
      <Route path="/register" component={RegisterPage} />

      {/* ── Shared protected ── */}
      <Route path="/profile">
        <ProtectedRoute><ProfilePage /></ProtectedRoute>
      </Route>

      {/* ── Super admin ── */}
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
      <Route path="/admin/institute-settings">
        <ProtectedRoute allowedRoles={["super_admin"]}><InstituteSettings /></ProtectedRoute>
      </Route>
      <Route path="/admin/inquiries">
        <ProtectedRoute allowedRoles={["super_admin"]}><AdminInquiries /></ProtectedRoute>
      </Route>
      <Route path="/admin/website/courses">
        <ProtectedRoute allowedRoles={["super_admin"]}><WebsiteCoursesAdmin /></ProtectedRoute>
      </Route>
      <Route path="/admin/website/homepage">
        <ProtectedRoute allowedRoles={["super_admin"]}><HomepageEditor /></ProtectedRoute>
      </Route>
      <Route path="/admin/website/about">
        <ProtectedRoute allowedRoles={["super_admin"]}><AboutEditor /></ProtectedRoute>
      </Route>
      <Route path="/admin/website/theme">
        <ProtectedRoute allowedRoles={["super_admin"]}><ThemeEditor /></ProtectedRoute>
      </Route>
      <Route path="/admin/website">
        <ProtectedRoute allowedRoles={["super_admin"]}><WebsiteCMSDashboard /></ProtectedRoute>
      </Route>

      {/* ── Room admin ── */}
      <Route path="/room-admin">
        <ProtectedRoute allowedRoles={["room_admin"]}><RoomAdminDashboard /></ProtectedRoute>
      </Route>
      <Route path="/room-admin/courses/:id">
        {() => (
          <ProtectedRoute allowedRoles={["room_admin"]}>
            <RoomAdminCourseDetail />
          </ProtectedRoute>
        )}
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

      {/* ── Student ── */}
      <Route path="/student">
        <ProtectedRoute allowedRoles={["student"]}><StudentDashboard /></ProtectedRoute>
      </Route>
      <Route path="/student/courses">
        <ProtectedRoute allowedRoles={["student"]}><StudentCourses /></ProtectedRoute>
      </Route>
      <Route path="/student/courses/:id">
        {() => (
          <ProtectedRoute allowedRoles={["student"]}>
            <StudentCourseDetail />
          </ProtectedRoute>
        )}
      </Route>
      <Route path="/student/meetings">
        <ProtectedRoute allowedRoles={["student"]}><StudentMeetings /></ProtectedRoute>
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
      <Route path="/student/quiz">
        <ProtectedRoute allowedRoles={["student"]}><StudentQuiz /></ProtectedRoute>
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
      <Route path="/student/attendance">
        <ProtectedRoute allowedRoles={["student"]}><StudentAttendance /></ProtectedRoute>
      </Route>

      {/* ── Fallback ── */}
      <Route component={NotFound} />
    </Switch>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <AuthProvider>
            <AppRoutes />
            <FloatingChatbot />
          </AuthProvider>
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}
