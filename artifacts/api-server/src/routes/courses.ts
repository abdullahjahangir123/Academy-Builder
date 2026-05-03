import { Router } from "express";
import { db } from "@workspace/db";
import { coursesTable, roomsTable, lessonsTable, enrollmentsTable, quizzesTable, lessonProgressTable } from "@workspace/db";
import { eq, and, count } from "drizzle-orm";
import { authenticate, requireRole, AuthRequest } from "../middlewares/auth.js";

const router = Router();

async function formatCourse(course: typeof coursesTable.$inferSelect) {
  const [room] = await db.select().from(roomsTable).where(eq(roomsTable.id, course.roomId)).limit(1);
  const lessons = await db.select().from(lessonsTable).where(eq(lessonsTable.courseId, course.id));
  const enrollments = await db.select().from(enrollmentsTable).where(and(
    eq(enrollmentsTable.courseId, course.id),
    eq(enrollmentsTable.status, "active"),
  ));
  return {
    id: course.id,
    roomId: course.roomId,
    roomName: room?.name ?? "Unknown",
    title: course.title,
    description: course.description,
    thumbnailUrl: course.thumbnailUrl,
    status: course.status,
    dripEnabled: course.dripEnabled,
    dripIntervalDays: course.dripIntervalDays,
    price: course.price ? Number(course.price) : null,
    lessonCount: lessons.length,
    enrolledCount: enrollments.length,
    createdAt: course.createdAt,
  };
}

router.get("/courses", authenticate, async (req: AuthRequest, res) => {
  const { roomId, status, search } = req.query as Record<string, string>;
  let courses = await db.select().from(coursesTable);
  if (roomId) courses = courses.filter(c => c.roomId === parseInt(roomId));
  if (status) courses = courses.filter(c => c.status === status);
  if (search) {
    const s = search.toLowerCase();
    courses = courses.filter(c => c.title.toLowerCase().includes(s));
  }
  const formatted = await Promise.all(courses.map(formatCourse));
  res.json(formatted);
});

router.post("/courses", authenticate, requireRole("super_admin", "room_admin"), async (req: AuthRequest, res) => {
  const { roomId, title, description, thumbnailUrl, status, dripEnabled, dripIntervalDays, price } = req.body;
  if (!roomId || !title) { res.status(400).json({ error: "roomId and title required" }); return; }
  const [course] = await db.insert(coursesTable).values({
    roomId: Number(roomId), title, description, thumbnailUrl,
    status: status || "draft", dripEnabled: Boolean(dripEnabled),
    dripIntervalDays: dripIntervalDays ? Number(dripIntervalDays) : null,
    price: price ? String(price) : null,
  }).returning();
  res.status(201).json(await formatCourse(course));
});

router.get("/courses/:courseId", authenticate, async (req: AuthRequest, res) => {
  const courseId = parseInt(Array.isArray(req.params.courseId) ? req.params.courseId[0] : req.params.courseId);
  const [course] = await db.select().from(coursesTable).where(eq(coursesTable.id, courseId)).limit(1);
  if (!course) { res.status(404).json({ error: "Course not found" }); return; }

  const lessons = await db.select().from(lessonsTable).where(eq(lessonsTable.courseId, courseId)).orderBy(lessonsTable.orderIndex);
  const quizzes = await db.select().from(quizzesTable).where(eq(quizzesTable.courseId, courseId));

  let completedLessonIds: Set<number> = new Set();
  if (req.userId) {
    const progress = await db.select().from(lessonProgressTable).where(eq(lessonProgressTable.studentId, req.userId));
    completedLessonIds = new Set(progress.map(p => p.lessonId));
  }

  const [room] = await db.select().from(roomsTable).where(eq(roomsTable.id, course.roomId)).limit(1);
  const enrollments = await db.select().from(enrollmentsTable).where(and(eq(enrollmentsTable.courseId, courseId), eq(enrollmentsTable.status, "active")));

  const enrolledAt: Date | null = req.userId
    ? (await db.select().from(enrollmentsTable).where(and(eq(enrollmentsTable.courseId, courseId), eq(enrollmentsTable.studentId, req.userId), eq(enrollmentsTable.status, "active"))).limit(1))[0]?.enrolledAt ?? null
    : null;

  const formattedLessons = lessons.map((lesson) => {
    let isUnlocked = true;
    if (course.dripEnabled && enrolledAt && lesson.dripAfterDays) {
      const unlockDate = new Date(enrolledAt.getTime() + lesson.dripAfterDays * 86400000);
      isUnlocked = new Date() >= unlockDate;
    }
    return {
      id: lesson.id,
      courseId: lesson.courseId,
      title: lesson.title,
      content: lesson.content,
      videoUrl: lesson.videoUrl,
      pdfUrl: lesson.pdfUrl,
      orderIndex: lesson.orderIndex,
      dripAfterDays: lesson.dripAfterDays,
      durationMinutes: lesson.durationMinutes,
      isUnlocked,
      isCompleted: completedLessonIds.has(lesson.id),
      createdAt: lesson.createdAt,
    };
  });

  res.json({
    id: course.id,
    roomId: course.roomId,
    roomName: room?.name ?? "Unknown",
    title: course.title,
    description: course.description,
    thumbnailUrl: course.thumbnailUrl,
    status: course.status,
    dripEnabled: course.dripEnabled,
    dripIntervalDays: course.dripIntervalDays,
    price: course.price ? Number(course.price) : null,
    lessonCount: lessons.length,
    enrolledCount: enrollments.length,
    createdAt: course.createdAt,
    lessons: formattedLessons,
    quizzes: quizzes.map(q => ({
      id: q.id,
      courseId: q.courseId,
      title: q.title,
      questions: q.questions,
      createdAt: q.createdAt,
    })),
  });
});

router.put("/courses/:courseId", authenticate, requireRole("super_admin", "room_admin"), async (req: AuthRequest, res) => {
  const courseId = parseInt(Array.isArray(req.params.courseId) ? req.params.courseId[0] : req.params.courseId);
  const { title, description, thumbnailUrl, status, dripEnabled, dripIntervalDays, price } = req.body;
  const [course] = await db.update(coursesTable).set({
    title, description, thumbnailUrl, status, dripEnabled: Boolean(dripEnabled),
    dripIntervalDays: dripIntervalDays ? Number(dripIntervalDays) : null,
    price: price ? String(price) : null,
    updatedAt: new Date(),
  }).where(eq(coursesTable.id, courseId)).returning();
  if (!course) { res.status(404).json({ error: "Course not found" }); return; }
  res.json(await formatCourse(course));
});

router.delete("/courses/:courseId", authenticate, requireRole("super_admin", "room_admin"), async (req: AuthRequest, res) => {
  const courseId = parseInt(Array.isArray(req.params.courseId) ? req.params.courseId[0] : req.params.courseId);
  await db.delete(coursesTable).where(eq(coursesTable.id, courseId));
  res.status(204).send();
});

export default router;
