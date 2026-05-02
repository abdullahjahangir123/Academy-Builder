import { Router } from "express";
import { db } from "@workspace/db";
import { courseRatingsTable, usersTable } from "@workspace/db";
import { eq, avg, count, and } from "drizzle-orm";
import { authenticate, requireRole, AuthRequest } from "../middlewares/auth.js";

const router = Router();

router.get("/courses/:courseId/ratings", authenticate, async (req, res) => {
  const courseId = parseInt(req.params.courseId);
  const ratings = await db
    .select({
      id: courseRatingsTable.id,
      rating: courseRatingsTable.rating,
      review: courseRatingsTable.review,
      createdAt: courseRatingsTable.createdAt,
      studentId: courseRatingsTable.studentId,
      studentName: usersTable.name,
    })
    .from(courseRatingsTable)
    .leftJoin(usersTable, eq(courseRatingsTable.studentId, usersTable.id))
    .where(eq(courseRatingsTable.courseId, courseId))
    .orderBy(courseRatingsTable.createdAt);

  const [stats] = await db
    .select({
      avgRating: avg(courseRatingsTable.rating),
      totalRatings: count(courseRatingsTable.id),
    })
    .from(courseRatingsTable)
    .where(eq(courseRatingsTable.courseId, courseId));

  res.json({
    ratings,
    avgRating: stats?.avgRating ? parseFloat(stats.avgRating as string) : 0,
    totalRatings: stats?.totalRatings ?? 0,
  });
});

router.post("/courses/:courseId/ratings", authenticate, requireRole("student"), async (req: AuthRequest, res) => {
  const courseId = parseInt(req.params.courseId);
  const { rating, review } = req.body;

  if (!rating || rating < 1 || rating > 5) {
    res.status(400).json({ error: "rating must be 1-5" });
    return;
  }

  const existing = await db
    .select()
    .from(courseRatingsTable)
    .where(and(eq(courseRatingsTable.courseId, courseId), eq(courseRatingsTable.studentId, req.userId!)))
    .limit(1);

  if (existing.length > 0) {
    const [updated] = await db
      .update(courseRatingsTable)
      .set({ rating, review: review?.trim() || null })
      .where(and(eq(courseRatingsTable.courseId, courseId), eq(courseRatingsTable.studentId, req.userId!)))
      .returning();
    res.json(updated);
    return;
  }

  const [newRating] = await db.insert(courseRatingsTable).values({
    courseId,
    studentId: req.userId!,
    rating,
    review: review?.trim() || null,
  }).returning();

  res.status(201).json(newRating);
});

export default router;
