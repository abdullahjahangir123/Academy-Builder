import { Router } from "express";
import { db } from "@workspace/db";
import { usersTable, roomsTable, notificationsTable, activityLogTable } from "@workspace/db";
import { eq, and, ilike, or } from "drizzle-orm";
import { authenticate, requireRole, AuthRequest } from "../middlewares/auth.js";

const router = Router();

function formatUser(user: typeof usersTable.$inferSelect) {
  return {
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
  };
}

router.get("/users", authenticate, async (req: AuthRequest, res) => {
  const { role, status, search } = req.query as Record<string, string>;
  let users = await db.select().from(usersTable);

  // Room admins can only see students in their room; super_admin sees all
  const [me] = await db.select().from(usersTable).where(eq(usersTable.id, req.userId!)).limit(1);
  if (!me) { res.status(401).json({ error: "Unauthorized" }); return; }
  if (me.role !== "super_admin") {
    if (me.role === "room_admin" && me.roomId) {
      users = users.filter(u => u.roomId === me.roomId && u.role === "student");
    } else {
      res.status(403).json({ error: "Forbidden" }); return;
    }
  }

  if (role) users = users.filter(u => u.role === role);
  if (status) users = users.filter(u => u.status === status);
  if (search) {
    const s = search.toLowerCase();
    users = users.filter(u => u.name.toLowerCase().includes(s) || u.email.toLowerCase().includes(s));
  }

  // Return both array formats: { users: [...] } for new frontend, compatible with old
  res.json({ users: users.map(formatUser) });
});

router.get("/users/:userId", authenticate, async (req: AuthRequest, res) => {
  const userId = parseInt(req.params.userId);
  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, userId)).limit(1);
  if (!user) { res.status(404).json({ error: "User not found" }); return; }
  res.json(formatUser(user));
});

router.post("/users/:userId/approve", authenticate, requireRole("super_admin"), async (req: AuthRequest, res) => {
  const userId = parseInt(req.params.userId);
  const [user] = await db.update(usersTable).set({ status: "active", updatedAt: new Date() }).where(eq(usersTable.id, userId)).returning();
  if (!user) { res.status(404).json({ error: "User not found" }); return; }

  await db.insert(notificationsTable).values({
    userId,
    type: "admin_approval",
    title: "Account Approved",
    message: "Your account has been approved. Welcome to Abdullah Academy!",
    read: false,
  });

  await db.insert(activityLogTable).values({
    type: "user_approved",
    description: `User "${user.name}" was approved`,
    userId: req.userId,
  });

  res.json(formatUser(user));
});

router.post("/users/:userId/reject", authenticate, requireRole("super_admin"), async (req: AuthRequest, res) => {
  const userId = parseInt(req.params.userId);
  const [user] = await db.update(usersTable).set({ status: "rejected", updatedAt: new Date() }).where(eq(usersTable.id, userId)).returning();
  if (!user) { res.status(404).json({ error: "User not found" }); return; }

  await db.insert(notificationsTable).values({
    userId,
    type: "admin_approval",
    title: "Account Rejected",
    message: "Your account application was not approved at this time.",
    read: false,
  });

  res.json(formatUser(user));
});

export default router;
