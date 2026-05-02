import { Router } from "express";
import { db } from "@workspace/db";
import { announcementsTable, usersTable } from "@workspace/db";
import { eq, desc, and } from "drizzle-orm";
import { authenticate, requireRole, AuthRequest } from "../middlewares/auth.js";

const router = Router();

router.get("/announcements/:roomId", authenticate, async (req, res) => {
  const roomId = parseInt(req.params.roomId);
  const items = await db
    .select()
    .from(announcementsTable)
    .where(eq(announcementsTable.roomId, roomId))
    .orderBy(desc(announcementsTable.isPinned), desc(announcementsTable.createdAt));
  res.json(items);
});

router.post("/announcements/:roomId", authenticate, requireRole("super_admin", "room_admin"), async (req: AuthRequest, res) => {
  const roomId = parseInt(req.params.roomId);
  const { title, content, isPinned } = req.body;
  if (!title?.trim() || !content?.trim()) {
    res.status(400).json({ error: "title and content required" });
    return;
  }

  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, req.userId!)).limit(1);
  if (!user) { res.status(404).json({ error: "User not found" }); return; }

  const [announcement] = await db.insert(announcementsTable).values({
    roomId,
    authorId: req.userId!,
    authorName: user.name,
    title: title.trim(),
    content: content.trim(),
    isPinned: isPinned === true || isPinned === "true",
  }).returning();

  res.status(201).json(announcement);
});

router.put("/announcements/:roomId/:id", authenticate, requireRole("super_admin", "room_admin"), async (req: AuthRequest, res) => {
  const id = parseInt(req.params.id);
  const { title, content, isPinned } = req.body;
  const [announcement] = await db
    .update(announcementsTable)
    .set({ title, content, isPinned: isPinned === true, updatedAt: new Date() })
    .where(eq(announcementsTable.id, id))
    .returning();
  if (!announcement) { res.status(404).json({ error: "Not found" }); return; }
  res.json(announcement);
});

router.delete("/announcements/:roomId/:id", authenticate, requireRole("super_admin", "room_admin"), async (req, res) => {
  const id = parseInt(req.params.id);
  await db.delete(announcementsTable).where(eq(announcementsTable.id, id));
  res.status(204).send();
});

export default router;
