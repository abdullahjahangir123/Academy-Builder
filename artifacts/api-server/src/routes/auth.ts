import { Router } from "express";
import bcrypt from "bcryptjs";
import { db } from "@workspace/db";
import { usersTable, auditLogsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { authenticate, signToken, AuthRequest } from "../middlewares/auth.js";
import { nanoid } from "../lib/nanoid.js";

const router = Router();

async function createAuditLog(userId: number, action: string, req: any, meta?: object) {
  const ip = req.headers["x-forwarded-for"]?.toString().split(",")[0]?.trim()
    ?? req.socket?.remoteAddress ?? null;
  const ua = req.headers["user-agent"] ?? null;
  await db.insert(auditLogsTable).values({
    userId,
    action,
    ipAddress: ip,
    userAgent: ua,
    metadata: meta ? JSON.stringify(meta) : null,
  });
}

router.post("/auth/register", async (req, res) => {
  const { name, email, password, role, referralCode } = req.body;
  if (!name || !email || !password || !role) {
    res.status(400).json({ error: "Missing required fields" });
    return;
  }
  if (!["room_admin", "student"].includes(role)) {
    res.status(400).json({ error: "Invalid role" });
    return;
  }

  const existing = await db.select().from(usersTable).where(eq(usersTable.email, email)).limit(1);
  if (existing.length > 0) {
    res.status(409).json({ error: "Email already registered" });
    return;
  }

  let referredByUserId: number | undefined;
  let referralPoints = 0;
  if (referralCode) {
    const referrer = await db.select().from(usersTable).where(eq(usersTable.referralCode, referralCode)).limit(1);
    if (referrer.length > 0) {
      referredByUserId = referrer[0].id;
      await db.update(usersTable).set({ points: referrer[0].points + 50 }).where(eq(usersTable.id, referrer[0].id));
      referralPoints = 25;
    }
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const newReferralCode = nanoid(8).toUpperCase();
  const status = role === "room_admin" ? "pending" : "active";

  const [user] = await db.insert(usersTable).values({
    name,
    email,
    passwordHash,
    role: role as "room_admin" | "student",
    status: status as "pending" | "active",
    referralCode: newReferralCode,
    referredByUserId,
    points: referralPoints,
  }).returning();

  await createAuditLog(user.id, "REGISTER", req, { role });

  const token = signToken(user.id, user.role);
  res.status(201).json({
    token,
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
  });
});

router.post("/auth/login", async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    res.status(400).json({ error: "Missing email or password" });
    return;
  }

  const [user] = await db.select().from(usersTable).where(eq(usersTable.email, email)).limit(1);
  if (!user) {
    res.status(401).json({ error: "Invalid credentials" });
    return;
  }

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) {
    res.status(401).json({ error: "Invalid credentials" });
    return;
  }

  if (user.status === "rejected") {
    res.status(403).json({ error: "Account rejected" });
    return;
  }

  await db.update(usersTable).set({ lastLoginAt: new Date() }).where(eq(usersTable.id, user.id));
  await createAuditLog(user.id, "LOGIN", req, { role: user.role });

  const token = signToken(user.id, user.role);
  res.json({
    token,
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
  });
});

router.post("/auth/logout", authenticate, async (req: AuthRequest, res) => {
  await createAuditLog(req.userId!, "LOGOUT", req);
  res.json({ ok: true });
});

router.put("/auth/profile", authenticate, async (req: AuthRequest, res) => {
  const { name, currentPassword, newPassword } = req.body;
  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, req.userId!)).limit(1);
  if (!user) { res.status(404).json({ error: "User not found" }); return; }

  const updates: Record<string, unknown> = { updatedAt: new Date() };

  if (name?.trim()) updates.name = name.trim();

  if (newPassword) {
    if (!currentPassword) { res.status(400).json({ error: "currentPassword required" }); return; }
    const valid = await bcrypt.compare(currentPassword, user.passwordHash);
    if (!valid) { res.status(401).json({ error: "Current password is incorrect" }); return; }
    if (newPassword.length < 6) { res.status(400).json({ error: "New password must be at least 6 characters" }); return; }
    updates.passwordHash = await bcrypt.hash(newPassword, 10);
  }

  const [updated] = await db.update(usersTable).set(updates).where(eq(usersTable.id, req.userId!)).returning();
  res.json({
    id: updated.id, name: updated.name, email: updated.email, role: updated.role,
    status: updated.status, avatarUrl: updated.avatarUrl, referralCode: updated.referralCode,
    points: updated.points, roomId: updated.roomId, createdAt: updated.createdAt,
  });
});

router.get("/auth/face-descriptor", authenticate, async (req: AuthRequest, res) => {
  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, req.userId!)).limit(1);
  if (!user) { res.status(404).json({ error: "Not found" }); return; }
  const descriptor = user.faceDescriptor ? JSON.parse(user.faceDescriptor) as number[] : null;
  res.json({ faceDescriptor: descriptor });
});

router.put("/auth/face-descriptor", authenticate, async (req: AuthRequest, res) => {
  const { faceDescriptor } = req.body;
  if (!faceDescriptor || !Array.isArray(faceDescriptor)) {
    res.status(400).json({ error: "faceDescriptor array required" });
    return;
  }
  await db.update(usersTable)
    .set({ faceDescriptor: JSON.stringify(faceDescriptor), updatedAt: new Date() })
    .where(eq(usersTable.id, req.userId!));
  await createAuditLog(req.userId!, "FACE_REGISTERED", req);
  res.json({ ok: true });
});

router.get("/auth/me", authenticate, async (req: AuthRequest, res) => {
  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, req.userId!)).limit(1);
  if (!user) {
    res.status(404).json({ error: "User not found" });
    return;
  }
  res.json({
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
    hasFaceDescriptor: !!user.faceDescriptor,
    lastLoginAt: user.lastLoginAt,
  });
});

export default router;
