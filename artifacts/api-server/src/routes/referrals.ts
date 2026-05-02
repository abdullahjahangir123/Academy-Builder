import { Router } from "express";
import { db } from "@workspace/db";
import { usersTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import { authenticate, AuthRequest } from "../middlewares/auth.js";

const router = Router();

// Leaderboard sorted by points
router.get("/referrals/leaderboard", authenticate, async (req, res) => {
  const allUsers = await db.select().from(usersTable).orderBy(desc(usersTable.points));
  const leaderboard = allUsers
    .filter(u => u.role === "student" || u.role === "room_admin")
    .slice(0, 20)
    .map((u, idx) => ({
      id: u.id,
      rank: idx + 1,
      name: u.name,
      role: u.role,
      avatarUrl: u.avatarUrl,
      points: u.points,
      referral_code: u.referralCode,
    }));

  res.json({ leaderboard });
});

// Platform-wide referral stats (super admin)
router.get("/referrals/stats", authenticate, async (req, res) => {
  const allUsers = await db.select().from(usersTable);
  const referredUsers = allUsers.filter(u => u.referredByUserId !== null);
  res.json({
    totalReferrals: referredUsers.length,
    pointsAwarded: referredUsers.length * 50,
  });
});

// Student learner leaderboard
router.get("/referrals/learner-leaderboard", authenticate, async (req, res) => {
  const students = await db.select().from(usersTable).where(eq(usersTable.role, "student"));
  const ranked = students
    .sort((a, b) => b.points - a.points)
    .slice(0, 20)
    .map((u, idx) => ({
      id: u.id,
      rank: idx + 1,
      name: u.name,
      avatarUrl: u.avatarUrl,
      points: u.points,
      referral_code: u.referralCode,
    }));

  res.json({ leaderboard: ranked });
});

// My referral info
router.get("/referrals/my", authenticate, async (req: AuthRequest, res) => {
  const userId = req.userId!;
  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, userId)).limit(1);
  if (!user) { res.status(404).json({ error: "User not found" }); return; }

  const referred = await db.select().from(usersTable).where(eq(usersTable.referredByUserId, userId));

  res.json({
    referral_code: user.referralCode ?? "",
    total_referrals: referred.length,
    points_earned: referred.length * 50,
    referred_users: referred.map(r => ({
      name: r.name,
      joined_at: r.createdAt,
      points_awarded: 50,
    })),
  });
});

// Apply referral code when signing up
router.post("/referrals/apply", authenticate, async (req: AuthRequest, res) => {
  const { code } = req.body;
  const userId = req.userId!;

  const [referrer] = await db.select().from(usersTable).where(eq(usersTable.referralCode, code)).limit(1);
  if (!referrer) { res.status(404).json({ error: "Invalid referral code" }); return; }
  if (referrer.id === userId) { res.status(400).json({ error: "Cannot use your own referral code" }); return; }

  await db.update(usersTable).set({ referredByUserId: referrer.id }).where(eq(usersTable.id, userId));
  await db.update(usersTable).set({ points: (referrer.points ?? 0) + 50 }).where(eq(usersTable.id, referrer.id));

  res.json({ message: "Referral applied successfully", pointsAwarded: 50 });
});

export default router;
