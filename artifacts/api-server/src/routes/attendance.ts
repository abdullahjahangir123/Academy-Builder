import { Router } from "express";
import { db } from "@workspace/db";
import { attendanceTable, meetingsTable, usersTable, dailyCheckInsTable, auditLogsTable } from "@workspace/db";
import { eq, and, desc } from "drizzle-orm";
import { authenticate, requireRole, AuthRequest } from "../middlewares/auth.js";

const router = Router();

router.get("/attendance", authenticate, async (req: AuthRequest, res) => {
  const { meetingId, studentId } = req.query as Record<string, string>;
  let records = await db.select().from(attendanceTable);

  if (meetingId) records = records.filter(r => r.meetingId === parseInt(meetingId));
  if (studentId) records = records.filter(r => r.studentId === parseInt(studentId));

  const formatted = await Promise.all(records.map(async (r) => {
    const [meeting] = await db.select().from(meetingsTable).where(eq(meetingsTable.id, r.meetingId)).limit(1);
    const [student] = await db.select().from(usersTable).where(eq(usersTable.id, r.studentId)).limit(1);
    return {
      id: r.id,
      meetingId: r.meetingId,
      meetingTitle: meeting?.title ?? "Unknown",
      studentId: r.studentId,
      studentName: student?.name ?? "Unknown",
      joinedAt: r.joinedAt,
      leftAt: r.leftAt,
      durationMinutes: r.durationMinutes,
    };
  }));

  res.json(formatted);
});

router.post("/attendance/join", authenticate, async (req: AuthRequest, res) => {
  const { meetingId } = req.body;
  if (!meetingId) { res.status(400).json({ error: "meetingId required" }); return; }
  const studentId = req.userId!;

  const [meeting] = await db.select().from(meetingsTable).where(eq(meetingsTable.id, Number(meetingId))).limit(1);
  if (!meeting) { res.status(404).json({ error: "Meeting not found" }); return; }

  const [existing] = await db.select().from(attendanceTable).where(and(
    eq(attendanceTable.meetingId, Number(meetingId)),
    eq(attendanceTable.studentId, studentId),
  )).limit(1);

  if (existing) {
    res.json({ meetingUrl: meeting.meetingUrl ?? "", attendanceId: existing.id });
    return;
  }

  const [att] = await db.insert(attendanceTable).values({ meetingId: Number(meetingId), studentId }).returning();
  res.json({ meetingUrl: meeting.meetingUrl ?? "", attendanceId: att.id });
});

// Daily face check-in
router.post("/attendance/check-in", authenticate, requireRole("student"), async (req: AuthRequest, res) => {
  const { faceVerified } = req.body;
  const userId = req.userId!;
  const today = new Date().toISOString().slice(0, 10);

  const [existing] = await db.select().from(dailyCheckInsTable)
    .where(and(eq(dailyCheckInsTable.userId, userId), eq(dailyCheckInsTable.date, today)))
    .limit(1);

  if (existing) {
    res.json({ alreadyMarked: true, checkIn: existing });
    return;
  }

  const [checkIn] = await db.insert(dailyCheckInsTable).values({
    userId,
    date: today,
    status: "present",
    faceVerified: faceVerified === true,
  }).returning();

  // Audit log
  const ip = req.headers["x-forwarded-for"]?.toString().split(",")[0]?.trim() ?? req.socket?.remoteAddress ?? null;
  await db.insert(auditLogsTable).values({
    userId,
    action: "FACE_ATTENDANCE",
    ipAddress: ip,
    userAgent: req.headers["user-agent"] ?? null,
    metadata: JSON.stringify({ date: today, faceVerified }),
  });

  res.status(201).json({ alreadyMarked: false, checkIn });
});

// Student's own check-in history
router.get("/attendance/check-ins", authenticate, requireRole("student"), async (req: AuthRequest, res) => {
  const userId = req.userId!;
  const checkIns = await db.select().from(dailyCheckInsTable)
    .where(eq(dailyCheckInsTable.userId, userId))
    .orderBy(desc(dailyCheckInsTable.date));

  const today = new Date().toISOString().slice(0, 10);
  const todayRecord = checkIns.find(c => c.date === today) ?? null;

  res.json({ checkIns, todayRecord });
});

// Admin: all daily check-ins
router.get("/admin/check-ins", authenticate, async (req: AuthRequest, res) => {
  const { date, userId } = req.query as Record<string, string>;
  let records = await db.select().from(dailyCheckInsTable).orderBy(desc(dailyCheckInsTable.markedAt));

  if (date) records = records.filter(r => r.date === date);
  if (userId) records = records.filter(r => r.userId === parseInt(userId));

  const allUsers = await db.select().from(usersTable);
  const userMap = new Map(allUsers.map(u => [u.id, u]));

  const formatted = records.map(r => ({
    ...r,
    userName: userMap.get(r.userId)?.name ?? "Unknown",
    userEmail: userMap.get(r.userId)?.email ?? "",
  }));

  res.json(formatted);
});

router.get("/my/attendance", authenticate, requireRole("student"), async (req: AuthRequest, res) => {
  const studentId = req.userId!;
  const records = await db.select().from(attendanceTable).where(eq(attendanceTable.studentId, studentId));
  const allMeetings = await db.select().from(meetingsTable);

  const formatted = await Promise.all(records.map(async (r) => {
    const meeting = allMeetings.find(m => m.id === r.meetingId);
    return {
      id: r.id,
      meetingId: r.meetingId,
      meetingTitle: meeting?.title ?? "Unknown",
      studentId,
      studentName: "",
      joinedAt: r.joinedAt,
      leftAt: r.leftAt,
      durationMinutes: r.durationMinutes,
    };
  }));

  res.json({
    totalMeetings: allMeetings.length,
    attended: records.length,
    attendanceRate: allMeetings.length > 0 ? Math.round((records.length / allMeetings.length) * 100) : 0,
    records: formatted,
  });
});

export default router;
