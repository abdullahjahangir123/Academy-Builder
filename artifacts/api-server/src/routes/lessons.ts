import { Router } from "express";
import { db } from "@workspace/db";
import { lessonsTable, lessonProgressTable, usersTable, enrollmentsTable, coursesTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import { authenticate, requireRole, AuthRequest } from "../middlewares/auth.js";

const router = Router();

// Alias: GET /lessons?courseId=X  (used by frontend)
router.get("/lessons", authenticate, async (req: AuthRequest, res) => {
  const courseId = parseInt(req.query.courseId as string);
  if (!courseId) { res.status(400).json({ error: "courseId required" }); return; }

  const lessons = await db.select().from(lessonsTable).where(eq(lessonsTable.courseId, courseId)).orderBy(lessonsTable.orderIndex);

  let completedLessonIds: Set<number> = new Set();
  if (req.userId) {
    const progress = await db.select().from(lessonProgressTable).where(eq(lessonProgressTable.studentId, req.userId));
    completedLessonIds = new Set(progress.map(p => p.lessonId));
  }

  res.json({
    lessons: lessons.map(lesson => ({
      id: lesson.id,
      courseId: lesson.courseId,
      title: lesson.title,
      content: lesson.content,
      orderIndex: lesson.orderIndex,
      order_index: lesson.orderIndex,
      dripAfterDays: lesson.dripAfterDays,
      drip_after_days: lesson.dripAfterDays,
      durationMinutes: lesson.durationMinutes,
      duration_minutes: lesson.durationMinutes,
      completed: completedLessonIds.has(lesson.id),
      locked: false,
    })),
  });
});

// Alias: POST /lessons  (used by frontend room admin course-detail)
router.post("/lessons", authenticate, requireRole("super_admin", "room_admin"), async (req: AuthRequest, res) => {
  const { courseId, title, content, orderIndex, dripAfterDays, drip_after_days, durationMinutes, duration_minutes } = req.body;
  if (!courseId || !title) { res.status(400).json({ error: "courseId and title required" }); return; }

  const [lesson] = await db.insert(lessonsTable).values({
    courseId: Number(courseId), title, content,
    orderIndex: orderIndex ?? 1,
    dripAfterDays: dripAfterDays ?? drip_after_days ?? null,
    durationMinutes: durationMinutes ?? duration_minutes ?? 30,
  }).returning();

  res.status(201).json({
    id: lesson.id, courseId: lesson.courseId, title: lesson.title,
    content: lesson.content, orderIndex: lesson.orderIndex,
    dripAfterDays: lesson.dripAfterDays, durationMinutes: lesson.durationMinutes,
    completed: false, locked: false,
  });
});

router.get("/courses/:courseId/lessons", authenticate, async (req: AuthRequest, res) => {
  const courseId = parseInt(req.params.courseId);
  const lessons = await db.select().from(lessonsTable).where(eq(lessonsTable.courseId, courseId)).orderBy(lessonsTable.orderIndex);

  let completedLessonIds: Set<number> = new Set();
  if (req.userId) {
    const progress = await db.select().from(lessonProgressTable).where(eq(lessonProgressTable.studentId, req.userId));
    completedLessonIds = new Set(progress.map(p => p.lessonId));
  }

  res.json(lessons.map(lesson => ({
    id: lesson.id,
    courseId: lesson.courseId,
    title: lesson.title,
    content: lesson.content,
    videoUrl: lesson.videoUrl,
    pdfUrl: lesson.pdfUrl,
    orderIndex: lesson.orderIndex,
    dripAfterDays: lesson.dripAfterDays,
    durationMinutes: lesson.durationMinutes,
    isUnlocked: true,
    isCompleted: completedLessonIds.has(lesson.id),
    createdAt: lesson.createdAt,
  })));
});

router.post("/courses/:courseId/lessons", authenticate, requireRole("super_admin", "room_admin"), async (req: AuthRequest, res) => {
  const courseId = parseInt(req.params.courseId);
  const { title, content, videoUrl, pdfUrl, orderIndex, dripAfterDays, durationMinutes } = req.body;
  if (!title) { res.status(400).json({ error: "title required" }); return; }

  const [lesson] = await db.insert(lessonsTable).values({
    courseId, title, content, videoUrl, pdfUrl,
    orderIndex: orderIndex ?? 0,
    dripAfterDays: dripAfterDays ? Number(dripAfterDays) : null,
    durationMinutes: durationMinutes ? Number(durationMinutes) : null,
  }).returning();

  res.status(201).json({
    id: lesson.id,
    courseId: lesson.courseId,
    title: lesson.title,
    content: lesson.content,
    videoUrl: lesson.videoUrl,
    pdfUrl: lesson.pdfUrl,
    orderIndex: lesson.orderIndex,
    dripAfterDays: lesson.dripAfterDays,
    durationMinutes: lesson.durationMinutes,
    isUnlocked: true,
    isCompleted: false,
    createdAt: lesson.createdAt,
  });
});

router.put("/courses/:courseId/lessons/:lessonId", authenticate, requireRole("super_admin", "room_admin"), async (req: AuthRequest, res) => {
  const lessonId = parseInt(req.params.lessonId);
  const { title, content, videoUrl, pdfUrl, orderIndex, dripAfterDays, durationMinutes } = req.body;
  const [lesson] = await db.update(lessonsTable).set({
    title, content, videoUrl, pdfUrl,
    orderIndex: orderIndex ?? 0,
    dripAfterDays: dripAfterDays ? Number(dripAfterDays) : null,
    durationMinutes: durationMinutes ? Number(durationMinutes) : null,
    updatedAt: new Date(),
  }).where(eq(lessonsTable.id, lessonId)).returning();
  if (!lesson) { res.status(404).json({ error: "Lesson not found" }); return; }
  res.json({ ...lesson, isUnlocked: true, isCompleted: false });
});

router.delete("/courses/:courseId/lessons/:lessonId", authenticate, requireRole("super_admin", "room_admin"), async (req, res) => {
  const lessonId = parseInt(req.params.lessonId);
  await db.delete(lessonsTable).where(eq(lessonsTable.id, lessonId));
  res.status(204).send();
});

router.post("/lessons/:lessonId/complete", authenticate, requireRole("student"), async (req: AuthRequest, res) => {
  const lessonId = parseInt(req.params.lessonId);
  const studentId = req.userId!;

  const existing = await db.select().from(lessonProgressTable).where(and(
    eq(lessonProgressTable.lessonId, lessonId),
    eq(lessonProgressTable.studentId, studentId),
  )).limit(1);

  if (existing.length > 0) {
    res.json({ lessonId, studentId, completedAt: existing[0].completedAt, pointsEarned: 0 });
    return;
  }

  const pointsEarned = 10;
  const [progress] = await db.insert(lessonProgressTable).values({
    lessonId, studentId, pointsEarned,
  }).returning();

  await db.update(usersTable).set({
    points: (await db.select().from(usersTable).where(eq(usersTable.id, studentId)).limit(1))[0].points + pointsEarned,
    updatedAt: new Date(),
  }).where(eq(usersTable.id, studentId));

  res.json({ lessonId, studentId, completedAt: progress.completedAt, pointsEarned });
});

export default router;
