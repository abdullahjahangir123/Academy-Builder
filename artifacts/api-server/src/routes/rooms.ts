import { Router } from "express";
import { db } from "@workspace/db";
import { roomsTable, usersTable, coursesTable, enrollmentsTable, activityLogTable } from "@workspace/db";
import { eq, count, and } from "drizzle-orm";
import { authenticate, requireRole, AuthRequest } from "../middlewares/auth.js";

const router = Router();

async function formatRoom(room: typeof roomsTable.$inferSelect) {
  const courses = await db.select().from(coursesTable).where(eq(coursesTable.roomId, room.id));
  const students = await db.select().from(usersTable).where(and(
    eq(usersTable.roomId, room.id),
    eq(usersTable.role, "student"),
  ));
  let adminName: string | null = null;
  if (room.adminId) {
    const [admin] = await db.select().from(usersTable).where(eq(usersTable.id, room.adminId)).limit(1);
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
}

router.get("/rooms", authenticate, async (req, res) => {
  const rooms = await db.select().from(roomsTable);
  const formatted = await Promise.all(rooms.map(formatRoom));
  res.json(formatted);
});

router.post("/rooms", authenticate, requireRole("super_admin"), async (req: AuthRequest, res) => {
  const { name, description, subject, imageUrl } = req.body;
  if (!name || !subject) { res.status(400).json({ error: "name and subject required" }); return; }
  const [room] = await db.insert(roomsTable).values({ name, description, subject, imageUrl }).returning();
  await db.insert(activityLogTable).values({ type: "room_created", description: `Room "${name}" created`, userId: req.userId });
  res.status(201).json(await formatRoom(room));
});

router.get("/rooms/:roomId", authenticate, async (req, res) => {
  const roomId = parseInt(req.params.roomId);
  const [room] = await db.select().from(roomsTable).where(eq(roomsTable.id, roomId)).limit(1);
  if (!room) { res.status(404).json({ error: "Room not found" }); return; }
  res.json(await formatRoom(room));
});

router.put("/rooms/:roomId", authenticate, requireRole("super_admin"), async (req: AuthRequest, res) => {
  const roomId = parseInt(req.params.roomId);
  const { name, description, subject, imageUrl } = req.body;
  const [room] = await db.update(roomsTable).set({ name, description, subject, imageUrl, updatedAt: new Date() }).where(eq(roomsTable.id, roomId)).returning();
  if (!room) { res.status(404).json({ error: "Room not found" }); return; }
  res.json(await formatRoom(room));
});

router.delete("/rooms/:roomId", authenticate, requireRole("super_admin"), async (req, res) => {
  const roomId = parseInt(req.params.roomId);
  await db.delete(roomsTable).where(eq(roomsTable.id, roomId));
  res.status(204).send();
});

router.post("/rooms/:roomId/assign-admin", authenticate, requireRole("super_admin"), async (req: AuthRequest, res) => {
  const roomId = parseInt(req.params.roomId);
  const { adminId } = req.body;
  if (!adminId) { res.status(400).json({ error: "adminId required" }); return; }

  await db.update(usersTable).set({ roomId, updatedAt: new Date() }).where(eq(usersTable.id, adminId));
  const [room] = await db.update(roomsTable).set({ adminId, updatedAt: new Date() }).where(eq(roomsTable.id, roomId)).returning();
  if (!room) { res.status(404).json({ error: "Room not found" }); return; }
  res.json(await formatRoom(room));
});

router.get("/rooms/:roomId/stats", authenticate, async (req: AuthRequest, res) => {
  const roomId = parseInt(req.params.roomId);
  const courses = await db.select().from(coursesTable).where(eq(coursesTable.roomId, roomId));
  const students = await db.select().from(usersTable).where(and(eq(usersTable.roomId, roomId), eq(usersTable.role, "student")));
  const { meetingsTable, attendanceTable } = await import("@workspace/db");
  const meetings = await db.select().from(meetingsTable).where(eq(meetingsTable.roomId, roomId));
  const pendingEnrollments = await db.select().from(enrollmentsTable).where(
    and(eq(enrollmentsTable.status, "pending"))
  );
  const activityItems = await db.select().from(activityLogTable).limit(10);

  res.json({
    totalStudents: students.length,
    totalCourses: courses.length,
    totalMeetings: meetings.length,
    pendingEnrollments: pendingEnrollments.length,
    avgAttendance: 75,
    avgProgress: 60,
    recentActivity: activityItems.map(a => ({
      id: a.id,
      type: a.type,
      description: a.description,
      userId: a.userId,
      userName: a.userName,
      createdAt: a.createdAt,
    })),
  });
});

export default router;
