import { Router } from "express";
import { db } from "@workspace/db";
import { meetingsTable, attendanceTable, roomsTable } from "@workspace/db";
import { eq, and, desc } from "drizzle-orm";
import { authenticate, requireRole, AuthRequest } from "../middlewares/auth.js";

const router = Router();

// Alias: GET /meetings  — returns all meetings for the current user's room (or all if super_admin)
router.get("/meetings", authenticate, async (req: AuthRequest, res) => {
  const { roomId } = req.query as Record<string, string>;
  let meetings = await db.select().from(meetingsTable);

  if (roomId) {
    meetings = meetings.filter(m => m.roomId === parseInt(roomId));
  }
  // Sort upcoming first
  meetings.sort((a, b) => new Date(a.scheduledAt).getTime() - new Date(b.scheduledAt).getTime());
  const formatted = await Promise.all(meetings.map(formatMeeting));
  res.json({ meetings: formatted });
});

// Alias: POST /meetings  — create a meeting with roomId in body
router.post("/meetings", authenticate, requireRole("super_admin", "room_admin"), async (req: AuthRequest, res) => {
  const { roomId, title, description, scheduledAt, durationMinutes, meetingUrl, provider } = req.body;
  if (!roomId || !title || !scheduledAt) { res.status(400).json({ error: "roomId, title, scheduledAt required" }); return; }

  let finalMeetingUrl = meetingUrl;
  if ((!provider || provider === "jitsi") && !meetingUrl) {
    const roomName = `aa-${title.toLowerCase().replace(/\s+/g, "-")}-${Date.now()}`;
    finalMeetingUrl = `https://meet.jit.si/${roomName}`;
  }

  const [meeting] = await db.insert(meetingsTable).values({
    roomId: Number(roomId), title, description,
    scheduledAt: new Date(scheduledAt),
    durationMinutes: Number(durationMinutes) || 60,
    meetingUrl: finalMeetingUrl,
    provider: provider || "jitsi",
  }).returning();

  res.status(201).json(await formatMeeting(meeting));
});

function getMeetingStatus(meeting: typeof meetingsTable.$inferSelect): "scheduled" | "live" | "ended" {
  const now = new Date();
  const start = new Date(meeting.scheduledAt);
  const end = new Date(start.getTime() + meeting.durationMinutes * 60000);
  if (now < start) return "scheduled";
  if (now >= start && now <= end) return "live";
  return "ended";
}

async function formatMeeting(meeting: typeof meetingsTable.$inferSelect) {
  const [room] = await db.select().from(roomsTable).where(eq(roomsTable.id, meeting.roomId)).limit(1);
  const attendance = await db.select().from(attendanceTable).where(eq(attendanceTable.meetingId, meeting.id));
  return {
    id: meeting.id,
    roomId: meeting.roomId,
    roomName: room?.name ?? "Unknown",
    title: meeting.title,
    description: meeting.description,
    scheduledAt: meeting.scheduledAt,
    durationMinutes: meeting.durationMinutes,
    meetingUrl: meeting.meetingUrl,
    provider: meeting.provider,
    attendeeCount: attendance.length,
    status: getMeetingStatus(meeting),
    createdAt: meeting.createdAt,
  };
}

router.get("/rooms/:roomId/meetings", authenticate, async (req, res) => {
  const roomId = parseInt(req.params.roomId);
  const { upcoming } = req.query;
  let meetings = await db.select().from(meetingsTable).where(eq(meetingsTable.roomId, roomId));
  if (upcoming === "true") {
    meetings = meetings.filter(m => new Date(m.scheduledAt) > new Date());
  }
  meetings.sort((a, b) => new Date(a.scheduledAt).getTime() - new Date(b.scheduledAt).getTime());
  const formatted = await Promise.all(meetings.map(formatMeeting));
  res.json(formatted);
});

router.post("/rooms/:roomId/meetings", authenticate, requireRole("super_admin", "room_admin"), async (req: AuthRequest, res) => {
  const roomId = parseInt(req.params.roomId);
  const { title, description, scheduledAt, durationMinutes, meetingUrl, provider } = req.body;
  if (!title || !scheduledAt) { res.status(400).json({ error: "title and scheduledAt required" }); return; }

  let finalMeetingUrl = meetingUrl;
  if (provider === "jitsi" && !meetingUrl) {
    const roomName = `aa-${title.toLowerCase().replace(/\s+/g, "-")}-${Date.now()}`;
    finalMeetingUrl = `https://meet.jit.si/${roomName}`;
  }

  const [meeting] = await db.insert(meetingsTable).values({
    roomId, title, description,
    scheduledAt: new Date(scheduledAt),
    durationMinutes: Number(durationMinutes) || 60,
    meetingUrl: finalMeetingUrl,
    provider: provider || "jitsi",
  }).returning();

  res.status(201).json(await formatMeeting(meeting));
});

router.get("/meetings/:meetingId", authenticate, async (req, res) => {
  const meetingId = parseInt(req.params.meetingId);
  const [meeting] = await db.select().from(meetingsTable).where(eq(meetingsTable.id, meetingId)).limit(1);
  if (!meeting) { res.status(404).json({ error: "Meeting not found" }); return; }
  res.json(await formatMeeting(meeting));
});

router.delete("/meetings/:meetingId", authenticate, requireRole("super_admin", "room_admin"), async (req, res) => {
  const meetingId = parseInt(req.params.meetingId);
  await db.delete(meetingsTable).where(eq(meetingsTable.id, meetingId));
  res.status(204).send();
});

router.post("/meetings/:meetingId/join", authenticate, async (req: AuthRequest, res) => {
  const meetingId = parseInt(req.params.meetingId);
  const studentId = req.userId!;

  const [meeting] = await db.select().from(meetingsTable).where(eq(meetingsTable.id, meetingId)).limit(1);
  if (!meeting) { res.status(404).json({ error: "Meeting not found" }); return; }

  const [existing] = await db.select().from(attendanceTable).where(and(
    eq(attendanceTable.meetingId, meetingId),
    eq(attendanceTable.studentId, studentId),
  )).limit(1);

  let attendanceId: number;
  if (existing) {
    attendanceId = existing.id;
  } else {
    const [att] = await db.insert(attendanceTable).values({ meetingId, studentId }).returning();
    attendanceId = att.id;
  }

  res.json({ meetingUrl: meeting.meetingUrl ?? "", token: null, attendanceId });
});

export default router;
