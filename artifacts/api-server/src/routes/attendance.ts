import { Router } from "express";
import { db } from "@workspace/db";
import { attendanceTable, meetingsTable, usersTable, roomsTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import { authenticate, requireRole, AuthRequest } from "../middlewares/auth.js";

const router = Router();

router.get("/attendance", authenticate, async (req: AuthRequest, res) => {
  const { meetingId, studentId, roomId } = req.query as Record<string, string>;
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

// Alias: POST /attendance/join  — student joins a meeting (records attendance)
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
