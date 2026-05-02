import { Router } from "express";
import { db } from "@workspace/db";
import {
  usersTable, roomsTable, coursesTable, enrollmentsTable, lessonsTable,
  lessonProgressTable, meetingsTable, attendanceTable, notificationsTable, activityLogTable
} from "@workspace/db";
import { eq, and, desc, count } from "drizzle-orm";
import { authenticate, requireRole, AuthRequest } from "../middlewares/auth.js";

const router = Router();

router.get("/dashboard/super-admin", authenticate, requireRole("super_admin"), async (req: AuthRequest, res) => {
  const allUsers = await db.select().from(usersTable);
  const allRooms = await db.select().from(roomsTable);
  const allCourses = await db.select().from(coursesTable);
  const allEnrollments = await db.select().from(enrollmentsTable);
  const recentActivity = await db.select().from(activityLogTable).limit(10);

  const totalStudents = allUsers.filter(u => u.role === "student").length;
  const totalAdmins = allUsers.filter(u => u.role === "room_admin").length;
  const pendingAdminApprovals = allUsers.filter(u => u.role === "room_admin" && u.status === "pending").length;
  const pendingEnrollments = allEnrollments.filter(e => e.status === "pending").length;

  // Build rooms overview
  const roomsOverview = await Promise.all(allRooms.slice(0, 6).map(async (room) => {
    const courses = allCourses.filter(c => c.roomId === room.id);
    const students = allUsers.filter(u => u.roomId === room.id && u.role === "student");
    let adminName: string | null = null;
    if (room.adminId) {
      const admin = allUsers.find(u => u.id === room.adminId);
      if (admin) adminName = admin.name;
    }
    return {
      id: room.id,
      name: room.name,
      description: room.description,
      subject: room.subject,
      imageUrl: room.imageUrl,
      adminId: room.adminId,
      adminName,
      studentCount: students.length,
      courseCount: courses.length,
      createdAt: room.createdAt,
    };
  }));

  // Monthly growth (last 6 months)
  const now = new Date();
  const monthlyGrowth = Array.from({ length: 6 }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - (5 - i), 1);
    const next = new Date(d.getFullYear(), d.getMonth() + 1, 1);
    const students = allUsers.filter(u =>
      u.role === "student" && new Date(u.createdAt) >= d && new Date(u.createdAt) < next
    ).length;
    return {
      month: d.toLocaleString("default", { month: "short", year: "2-digit" }),
      students,
      revenue: students * 49,
    };
  });

  res.json({
    totalRooms: allRooms.length,
    totalAdmins,
    totalStudents,
    totalCourses: allCourses.length,
    totalRevenue: totalStudents * 49,
    pendingAdminApprovals,
    pendingEnrollments,
    roomsOverview,
    recentActivity: recentActivity.map(a => ({
      id: a.id,
      type: a.type,
      description: a.description,
      userId: a.userId,
      userName: a.userName,
      createdAt: a.createdAt,
    })),
    monthlyGrowth,
  });
});

router.get("/dashboard/room-admin", authenticate, requireRole("room_admin"), async (req: AuthRequest, res) => {
  const [admin] = await db.select().from(usersTable).where(eq(usersTable.id, req.userId!)).limit(1);
  if (!admin?.roomId) {
    res.status(400).json({ error: "No room assigned" });
    return;
  }

  const roomId = admin.roomId;
  const [room] = await db.select().from(roomsTable).where(eq(roomsTable.id, roomId)).limit(1);
  const allUsers = await db.select().from(usersTable);
  const courses = await db.select().from(coursesTable).where(eq(coursesTable.roomId, roomId));
  const meetings = await db.select().from(meetingsTable).where(eq(meetingsTable.roomId, roomId));
  const allEnrollments = await db.select().from(enrollmentsTable);
  const activity = await db.select().from(activityLogTable).limit(10);

  // Students in this room
  const students = allUsers.filter(u => u.roomId === roomId && u.role === "student");
  const courseIds = courses.map(c => c.id);
  const pendingEnrollments = allEnrollments.filter(e => courseIds.includes(e.courseId) && e.status === "pending");
  const upcomingMeetings = meetings.filter(m => new Date(m.scheduledAt) > new Date()).slice(0, 5);

  // Top students by points
  const topStudents = students
    .sort((a, b) => b.points - a.points)
    .slice(0, 5)
    .map((u, idx) => ({
      rank: idx + 1,
      userId: u.id,
      name: u.name,
      avatarUrl: u.avatarUrl,
      points: u.points,
      badge: null,
      referralCount: null,
    }));

  const roomFormatted = room ? {
    id: room.id,
    name: room.name,
    description: room.description,
    subject: room.subject,
    imageUrl: room.imageUrl,
    adminId: room.adminId,
    adminName: admin.name,
    studentCount: students.length,
    courseCount: courses.length,
    createdAt: room.createdAt,
  } : null;

  const stats = {
    totalStudents: students.length,
    totalCourses: courses.length,
    totalMeetings: meetings.length,
    pendingEnrollments: pendingEnrollments.length,
    avgAttendance: 75,
    avgProgress: 60,
    recentActivity: activity.slice(0, 5).map(a => ({
      id: a.id,
      type: a.type,
      description: a.description,
      userId: a.userId,
      userName: a.userName,
      createdAt: a.createdAt,
    })),
  };

  const pendingFormatted = await Promise.all(pendingEnrollments.map(async (e) => {
    const [course] = await db.select().from(coursesTable).where(eq(coursesTable.id, e.courseId)).limit(1);
    const [student] = await db.select().from(usersTable).where(eq(usersTable.id, e.studentId)).limit(1);
    return {
      id: e.id,
      courseId: e.courseId,
      courseTitle: course?.title ?? "Unknown",
      studentId: e.studentId,
      studentName: student?.name ?? "Unknown",
      studentEmail: student?.email ?? "",
      status: e.status,
      enrolledAt: e.enrolledAt,
      approvedAt: e.approvedAt,
    };
  }));

  const upcomingFormatted = await Promise.all(upcomingMeetings.map(async (m) => {
    const att = await db.select().from(attendanceTable).where(eq(attendanceTable.meetingId, m.id));
    return {
      id: m.id,
      roomId: m.roomId,
      roomName: room?.name ?? "Unknown",
      title: m.title,
      description: m.description,
      scheduledAt: m.scheduledAt,
      durationMinutes: m.durationMinutes,
      meetingUrl: m.meetingUrl,
      provider: m.provider,
      attendeeCount: att.length,
      status: new Date(m.scheduledAt) > new Date() ? "scheduled" : "ended",
      createdAt: m.createdAt,
    };
  }));

  res.json({
    room: roomFormatted,
    stats,
    pendingEnrollments: pendingFormatted,
    upcomingMeetings: upcomingFormatted,
    topStudents,
  });
});

router.get("/dashboard/student", authenticate, requireRole("student"), async (req: AuthRequest, res) => {
  const studentId = req.userId!;
  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, studentId)).limit(1);
  if (!user) { res.status(404).json({ error: "User not found" }); return; }

  const enrollments = await db.select().from(enrollmentsTable).where(eq(enrollmentsTable.studentId, studentId));
  const allMeetings = user.roomId ? await db.select().from(meetingsTable).where(eq(meetingsTable.roomId, user.roomId)) : [];
  const upcomingMeetings = allMeetings.filter(m => new Date(m.scheduledAt) > new Date()).slice(0, 5);
  const attended = await db.select().from(attendanceTable).where(eq(attendanceTable.studentId, studentId));
  const referred = await db.select().from(usersTable).where(eq(usersTable.referredByUserId, studentId));

  // Points ranking
  const allStudents = await db.select().from(usersTable).where(eq(usersTable.role, "student"));
  const sorted = allStudents.sort((a, b) => b.points - a.points);
  const rank = sorted.findIndex(s => s.id === studentId) + 1;

  // Recent lessons across enrolled courses
  const courseIds = enrollments.map(e => e.courseId);
  const allProgress = await db.select().from(lessonProgressTable).where(eq(lessonProgressTable.studentId, studentId));

  const enrolledFormatted = await Promise.all(enrollments.map(async (e) => {
    const [course] = await db.select().from(coursesTable).where(eq(coursesTable.id, e.courseId)).limit(1);
    const lessons = await db.select().from(lessonsTable).where(eq(lessonsTable.courseId, e.courseId));
    const [room] = course ? await db.select().from(roomsTable).where(eq(roomsTable.id, course.roomId)).limit(1) : [null];
    const completedLessons = allProgress.filter(p => lessons.some(l => l.id === p.lessonId)).length;
    const totalLessons = lessons.length;
    const progressPercent = totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0;
    return {
      id: e.id,
      courseId: e.courseId,
      courseTitle: course?.title ?? "Unknown",
      studentId,
      studentName: user.name,
      studentEmail: user.email,
      status: e.status,
      enrolledAt: e.enrolledAt,
      approvedAt: e.approvedAt,
      progressPercent,
      completedLessons,
      totalLessons,
      thumbnailUrl: course?.thumbnailUrl ?? null,
      roomName: room?.name ?? "Unknown",
    };
  }));

  const upcomingMeetingsFormatted = await Promise.all(upcomingMeetings.map(async (m) => {
    const att = await db.select().from(attendanceTable).where(eq(attendanceTable.meetingId, m.id));
    const [room] = await db.select().from(roomsTable).where(eq(roomsTable.id, m.roomId)).limit(1);
    return {
      id: m.id,
      roomId: m.roomId,
      roomName: room?.name ?? "",
      title: m.title,
      description: m.description,
      scheduledAt: m.scheduledAt,
      durationMinutes: m.durationMinutes,
      meetingUrl: m.meetingUrl,
      provider: m.provider,
      attendeeCount: att.length,
      status: "scheduled" as const,
      createdAt: m.createdAt,
    };
  }));

  res.json({
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      status: user.status,
      avatarUrl: user.avatarUrl,
      referralCode: user.referralCode,
      points: user.points,
      roomId: user.roomId,
      createdAt: user.createdAt,
    },
    enrolledCourses: enrolledFormatted,
    upcomingMeetings: upcomingMeetingsFormatted,
    recentLessons: [],
    points: user.points,
    rank: rank || null,
    attendanceSummary: {
      totalMeetings: allMeetings.length,
      attended: attended.length,
      attendanceRate: allMeetings.length > 0 ? Math.round((attended.length / allMeetings.length) * 100) : 0,
      records: attended.map(a => ({
        id: a.id,
        meetingId: a.meetingId,
        meetingTitle: "",
        studentId,
        studentName: user.name,
        joinedAt: a.joinedAt,
        leftAt: a.leftAt,
        durationMinutes: a.durationMinutes,
      })),
    },
    referralInfo: {
      referralCode: user.referralCode ?? "",
      totalReferrals: referred.length,
      pointsEarned: referred.length * 50,
      referredUsers: referred.map(r => ({ name: r.name, joinedAt: r.createdAt })),
    },
  });
});

router.get("/dashboard/notifications", authenticate, async (req: AuthRequest, res) => {
  const userId = req.userId!;
  const notifications = await db.select().from(notificationsTable).where(eq(notificationsTable.userId, userId));
  res.json(notifications.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).map(n => ({
    id: n.id,
    type: n.type,
    title: n.title,
    message: n.message,
    read: n.read,
    referenceId: n.referenceId,
    referenceType: n.referenceType,
    createdAt: n.createdAt,
  })));
});

export default router;
