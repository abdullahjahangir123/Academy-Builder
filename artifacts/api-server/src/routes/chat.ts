import { Router } from "express";
import { db } from "@workspace/db";
import { chatMessagesTable, usersTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import { authenticate, AuthRequest } from "../middlewares/auth.js";

const router = Router();

router.get("/chat/:roomId", authenticate, async (req: AuthRequest, res) => {
  const roomId = parseInt(req.params.roomId);
  const limit = Math.min(parseInt(req.query.limit as string) || 50, 200);
  const messages = await db
    .select()
    .from(chatMessagesTable)
    .where(eq(chatMessagesTable.roomId, roomId))
    .orderBy(desc(chatMessagesTable.createdAt))
    .limit(limit);
  res.json(messages.reverse());
});

router.post("/chat/:roomId", authenticate, async (req: AuthRequest, res) => {
  const roomId = parseInt(req.params.roomId);
  const { content } = req.body;
  if (!content?.trim()) {
    res.status(400).json({ error: "content required" });
    return;
  }

  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, req.userId!)).limit(1);
  if (!user) { res.status(404).json({ error: "User not found" }); return; }

  const [msg] = await db.insert(chatMessagesTable).values({
    roomId,
    userId: req.userId!,
    userName: user.name,
    userRole: req.userRole!,
    content: content.trim(),
  }).returning();

  res.status(201).json(msg);
});

router.delete("/chat/:roomId/:messageId", authenticate, async (req: AuthRequest, res) => {
  const messageId = parseInt(req.params.messageId);
  const [msg] = await db.select().from(chatMessagesTable).where(eq(chatMessagesTable.id, messageId)).limit(1);
  if (!msg) { res.status(404).json({ error: "Message not found" }); return; }
  if (msg.userId !== req.userId && req.userRole !== "super_admin" && req.userRole !== "room_admin") {
    res.status(403).json({ error: "Forbidden" }); return;
  }
  await db.delete(chatMessagesTable).where(eq(chatMessagesTable.id, messageId));
  res.status(204).send();
});

export default router;
