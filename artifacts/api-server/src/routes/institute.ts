import { Router } from "express";
import { db } from "@workspace/db";
import { instituteInfoTable, inquiriesTable } from "@workspace/db";
import { authenticate, requireRole } from "../middlewares/auth.js";
import { eq } from "drizzle-orm";

const router = Router();

router.get("/institute-info", async (_req, res) => {
  const [info] = await db.select().from(instituteInfoTable).limit(1);
  res.json(info ?? null);
});

router.put("/admin/institute-info", authenticate, requireRole("super_admin"), async (req, res) => {
  const { phone, email, address, hours, mapEmbed } = req.body;
  const [existing] = await db.select().from(instituteInfoTable).limit(1);
  const values = { phone, email, address, hours, mapEmbed };
  if (existing) {
    const [updated] = await db.update(instituteInfoTable).set(values).where(eq(instituteInfoTable.id, existing.id)).returning();
    res.json(updated);
    return;
  }
  const [created] = await db.insert(instituteInfoTable).values(values).returning();
  res.status(201).json(created);
});

router.post("/contact", async (req, res) => {
  const { name, email, message } = req.body;
  if (!name || !email || !message) {
    res.status(400).json({ error: "Missing required fields" });
    return;
  }
  const [inquiry] = await db.insert(inquiriesTable).values({ name, email, message }).returning();
  res.status(201).json(inquiry);
});

export default router;
