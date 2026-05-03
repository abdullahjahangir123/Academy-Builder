import { Router } from "express";
import { db } from "@workspace/db";
import { publicCoursesTable, siteContentTable } from "@workspace/db";
import { authenticate, requireRole } from "../middlewares/auth.js";
import { eq, asc, desc } from "drizzle-orm";

const router = Router();

/* ─── Public: Get all active courses ─── */
router.get("/website/courses", async (_req, res) => {
  const rows = await db
    .select()
    .from(publicCoursesTable)
    .where(eq(publicCoursesTable.isActive, true))
    .orderBy(asc(publicCoursesTable.sortOrder), asc(publicCoursesTable.id));
  res.json(rows);
});

/* ─── Public: Get single course by slug ─── */
router.get("/website/courses/:slug", async (req, res) => {
  const [row] = await db
    .select()
    .from(publicCoursesTable)
    .where(eq(publicCoursesTable.slug, req.params.slug));
  if (!row) { res.status(404).json({ error: "Course not found" }); return; }
  res.json(row);
});

/* ─── Public: Get site content by key ─── */
router.get("/website/content/:key", async (req, res) => {
  const [row] = await db
    .select()
    .from(siteContentTable)
    .where(eq(siteContentTable.key, req.params.key));
  res.json(row?.value ?? null);
});

/* ─── Admin: List all courses (incl. inactive) ─── */
router.get("/admin/website/courses", authenticate, requireRole("super_admin"), async (_req, res) => {
  const rows = await db
    .select()
    .from(publicCoursesTable)
    .orderBy(asc(publicCoursesTable.sortOrder), asc(publicCoursesTable.id));
  res.json(rows);
});

/* ─── Admin: Create course ─── */
router.post("/admin/website/courses", authenticate, requireRole("super_admin"), async (req, res) => {
  const {
    title, slug, category, description, duration, price,
    thumbnailGrad, thumbnailIcon, admissionOpen, outcomes, curriculum, sortOrder, isActive,
  } = req.body;
  if (!title || !slug) { res.status(400).json({ error: "title and slug are required" }); return; }
  const [created] = await db.insert(publicCoursesTable).values({
    title, slug, category: category ?? "Development",
    description: description ?? "", duration: duration ?? "3 months",
    price: price ?? 0, thumbnailGrad: thumbnailGrad ?? "from-blue-600 to-blue-800",
    thumbnailIcon: thumbnailIcon ?? "💻", admissionOpen: admissionOpen ?? true,
    outcomes: outcomes ?? [], curriculum: curriculum ?? [],
    sortOrder: sortOrder ?? 0, isActive: isActive ?? true,
  }).returning();
  res.status(201).json(created);
});

/* ─── Admin: Update course ─── */
router.put("/admin/website/courses/:id", authenticate, requireRole("super_admin"), async (req, res) => {
  const id = Number(req.params.id);
  const {
    title, slug, category, description, duration, price,
    thumbnailGrad, thumbnailIcon, admissionOpen, outcomes, curriculum, sortOrder, isActive,
  } = req.body;
  const [updated] = await db.update(publicCoursesTable).set({
    title, slug, category, description, duration, price,
    thumbnailGrad, thumbnailIcon, admissionOpen, outcomes, curriculum, sortOrder, isActive,
    updatedAt: new Date(),
  }).where(eq(publicCoursesTable.id, id)).returning();
  if (!updated) { res.status(404).json({ error: "Not found" }); return; }
  res.json(updated);
});

/* ─── Admin: Delete course ─── */
router.delete("/admin/website/courses/:id", authenticate, requireRole("super_admin"), async (req, res) => {
  const id = Number(req.params.id);
  await db.delete(publicCoursesTable).where(eq(publicCoursesTable.id, id));
  res.status(204).end();
});

/* ─── Admin: Get site content ─── */
router.get("/admin/website/content/:key", authenticate, requireRole("super_admin"), async (req, res) => {
  const [row] = await db.select().from(siteContentTable).where(eq(siteContentTable.key, req.params.key));
  res.json(row?.value ?? null);
});

/* ─── Admin: Upsert site content ─── */
router.put("/admin/website/content/:key", authenticate, requireRole("super_admin"), async (req, res) => {
  const key = req.params.key;
  const value = req.body;
  const [existing] = await db.select().from(siteContentTable).where(eq(siteContentTable.key, key));
  if (existing) {
    const [updated] = await db.update(siteContentTable)
      .set({ value, updatedAt: new Date() })
      .where(eq(siteContentTable.key, key))
      .returning();
    res.json(updated);
    return;
  }
  const [created] = await db.insert(siteContentTable).values({ key, value }).returning();
  res.status(201).json(created);
});

/* ─── Admin: Get all site content keys ─── */
router.get("/admin/website/content", authenticate, requireRole("super_admin"), async (_req, res) => {
  const rows = await db.select().from(siteContentTable).orderBy(desc(siteContentTable.updatedAt));
  res.json(rows);
});

export default router;
