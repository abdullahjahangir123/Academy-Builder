import { Router } from "express";
import { db } from "@workspace/db";
import { auditLogsTable, usersTable } from "@workspace/db";
import { eq, desc, and, gte, lte } from "drizzle-orm";
import { authenticate, requireRole, AuthRequest } from "../middlewares/auth.js";

const router = Router();

router.get("/admin/audit-logs", authenticate, requireRole("super_admin"), async (req: AuthRequest, res) => {
  const { userId, action, from, to, limit = "100" } = req.query as Record<string, string>;

  let logs = await db.select().from(auditLogsTable).orderBy(desc(auditLogsTable.createdAt)).limit(parseInt(limit));

  if (userId) logs = logs.filter(l => l.userId === parseInt(userId));
  if (action) logs = logs.filter(l => l.action === action.toUpperCase());
  if (from) logs = logs.filter(l => new Date(l.createdAt) >= new Date(from));
  if (to) logs = logs.filter(l => new Date(l.createdAt) <= new Date(to));

  const allUsers = await db.select().from(usersTable);
  const userMap = new Map(allUsers.map(u => [u.id, u]));

  const formatted = logs.map(log => {
    const user = userMap.get(log.userId);
    return {
      id: log.id,
      userId: log.userId,
      userName: user?.name ?? "Unknown",
      userEmail: user?.email ?? "",
      userRole: user?.role ?? "",
      action: log.action,
      ipAddress: log.ipAddress,
      userAgent: log.userAgent,
      metadata: log.metadata ? JSON.parse(log.metadata) : null,
      createdAt: log.createdAt,
    };
  });

  res.json(formatted);
});

export default router;
