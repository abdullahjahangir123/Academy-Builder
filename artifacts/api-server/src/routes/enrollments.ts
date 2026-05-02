import { Router } from "express";
import { db } from "@workspace/db";
import { enrollmentsTable, coursesTable, usersTable, roomsTable, lessonsTable, lessonProgressTable, notificationsTable, activityLogTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import { authenticate, requireRole, AuthRequest } from "../middlewares/auth.js";

const router = Router();

async function formatEnrollment(e: typeof enrollmentsTable.$inferSelect) {
  const [course] = await db.select().from(coursesTable).where(eq(coursesTable.id, e.courseId)).limit(1);
  const [student] = await db.select().from(usersTable).where(eq(usersTable.id, e.studentId)).limit(1);
  return {
    id: e.id,
    courseId: e.courseId,
    courseTitle: course?.title ?? "Unknown",
    studentId: e.studentId,
    studentName: student?.name ?? "Unknown",
    studentEmail: student?.email ?? "",
    status: e.status,
    enrolledAt: e.enrolledAt,
    approvedAt: e.approvedAt,
  };
}

router.get("/enrollments", authenticate, async (req: AuthRequest, res) => {
  const { courseId, roomId, studentId, status } = req.query as Record<string, string>;
  let enrollments = await db.select().from(enrollmentsTable);

  if (courseId) enrollments = enrollments.filter(e => e.courseId === parseInt(courseId));
  if (studentId) enrollments = enrollments.filter(e => e.studentId === parseInt(studentId));
  if (status) enrollments = enrollments.filter(e => e.status === status);

  if (roomId) {
    const courses = await db.select().from(coursesTable).where(eq(coursesTable.roomId, parseInt(roomId)));
    const courseIds = new Set(courses.map(c => c.id));
    enrollments = enrollments.filter(e => courseIds.has(e.courseId));
  }

  const formatted = await Promise.all(enrollments.map(formatEnrollment));
  res.json(formatted);
});

router.post("/enrollments", authenticate, requireRole("student"), async (req: AuthRequest, res) => {
  const { courseId } = req.body;
  if (!courseId) { res.status(400).json({ error: "courseId required" }); return; }

  const existing = await db.select().from(enrollmentsTable).where(and(
    eq(enrollmentsTable.courseId, Number(courseId)),
    eq(enrollmentsTable.studentId, req.userId!),
  )).limit(1);

  if (existing.length > 0) {
    res.status(409).json({ error: "Already enrolled" });
    return;
  }

  const [course] = await db.select().from(coursesTable).where(eq(coursesTable.id, Number(courseId))).limit(1);
  if (!course) { res.status(404).json({ error: "Course not found" }); return; }

  const [enrollment] = await db.insert(enrollmentsTable).values({
    courseId: Number(courseId),
    studentId: req.userId!,
    status: "pending",
  }).returning();

  // Notify room admin
  const [room] = await db.select().from(roomsTable).where(eq(roomsTable.id, course.roomId)).limit(1);
  if (room?.adminId) {
    const [student] = await db.select().from(usersTable).where(eq(usersTable.id, req.userId!)).limit(1);
    await db.insert(notificationsTable).values({
      userId: room.adminId,
      type: "enrollment_request",
      title: "New Enrollment Request",
      message: `${student?.name ?? "A student"} wants to enroll in "${course.title}"`,
      referenceId: enrollment.id,
      referenceType: "enrollment",
    });
  }

  res.status(201).json(await formatEnrollment(enrollment));
});

router.post("/enrollments/:enrollmentId/approve", authenticate, requireRole("super_admin", "room_admin"), async (req: AuthRequest, res) => {
  const enrollmentId = parseInt(req.params.enrollmentId);
  const [enrollment] = await db.update(enrollmentsTable).set({
    status: "active",
    approvedAt: new Date(),
    updatedAt: new Date(),
  }).where(eq(enrollmentsTable.id, enrollmentId)).returning();
  if (!enrollment) { res.status(404).json({ error: "Enrollment not found" }); return; }

  const [course] = await db.select().from(coursesTable).where(eq(coursesTable.id, enrollment.courseId)).limit(1);
  await db.insert(notificationsTable).values({
    userId: enrollment.studentId,
    type: "enrollment_request",
    title: "Enrollment Approved",
    message: `Your enrollment in "${course?.title ?? "the course"}" has been approved!`,
    referenceId: enrollment.courseId,
    referenceType: "course",
  });

  res.json(await formatEnrollment(enrollment));
});

router.post("/enrollments/:enrollmentId/reject", authenticate, requireRole("super_admin", "room_admin"), async (req: AuthRequest, res) => {
  const enrollmentId = parseInt(req.params.enrollmentId);
  const [enrollment] = await db.update(enrollmentsTable).set({
    status: "rejected",
    updatedAt: new Date(),
  }).where(eq(enrollmentsTable.id, enrollmentId)).returning();
  if (!enrollment) { res.status(404).json({ error: "Enrollment not found" }); return; }

  const [course] = await db.select().from(coursesTable).where(eq(coursesTable.id, enrollment.courseId)).limit(1);
  await db.insert(notificationsTable).values({
    userId: enrollment.studentId,
    type: "enrollment_request",
    title: "Enrollment Declined",
    message: `Your enrollment in "${course?.title ?? "the course"}" was not approved.`,
    referenceId: enrollment.courseId,
    referenceType: "course",
  });

  res.json(await formatEnrollment(enrollment));
});

// Alias: GET /enrollments/my  (used by frontend)
router.get("/enrollments/my", authenticate, requireRole("student"), async (req: AuthRequest, res) => {
  const studentId = req.userId!;
  const enrollments = await db.select().from(enrollmentsTable).where(eq(enrollmentsTable.studentId, studentId));
  const result = await Promise.all(enrollments.map(async (e) => {
    const [course] = await db.select().from(coursesTable).where(eq(coursesTable.id, e.courseId)).limit(1);
    const lessons = await db.select().from(lessonsTable).where(eq(lessonsTable.courseId, e.courseId));
    const progress = await db.select().from(lessonProgressTable).where(eq(lessonProgressTable.studentId, studentId)).then(p => p.filter(pp => lessons.some(l => l.id === pp.lessonId)));
    const completedLessons = progress.length;
    const totalLessons = lessons.length;
    const progressPercent = totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0;
    return {
      id: e.id, course_id: e.courseId, courseId: e.courseId, courseTitle: course?.title ?? "Unknown",
      studentId: e.studentId, status: e.status, enrolledAt: e.enrolledAt, approvedAt: e.approvedAt,
      progressPercent, completedLessons, totalLessons, progress: progressPercent,
    };
  }));
  res.json({ enrollments: result });
});

router.get("/my/enrollments", authenticate, requireRole("student"), async (req: AuthRequest, res) => {
  const studentId = req.userId!;
  const enrollments = await db.select().from(enrollmentsTable).where(eq(enrollmentsTable.studentId, studentId));

  const result = await Promise.all(enrollments.map(async (e) => {
    const [course] = await db.select().from(coursesTable).where(eq(coursesTable.id, e.courseId)).limit(1);
    const lessons = await db.select().from(lessonsTable).where(eq(lessonsTable.courseId, e.courseId));
    const progress = await db.select().from(lessonProgressTable).where(and(
      eq(lessonProgressTable.studentId, studentId),
    )).then(p => p.filter(pp => lessons.some(l => l.id === pp.lessonId)));
    const [room] = course ? await db.select().from(roomsTable).where(eq(roomsTable.id, course.roomId)).limit(1) : [null];

    const completedLessons = progress.length;
    const totalLessons = lessons.length;
    const progressPercent = totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0;

    return {
      id: e.id,
      courseId: e.courseId,
      courseTitle: course?.title ?? "Unknown",
      studentId: e.studentId,
      studentName: "",
      studentEmail: "",
      status: e.status,
      enrolledAt: e.enrolledAt,
      approvedAt: e.approvedAt,
      progressPercent,
      completedLessons,
      totalLessons,
      thumbnailUrl: course?.thumbnailUrl ?? null,
      roomName: room?.name ?? "Unknown",
    };
  }));

  res.json(result);
});

export default router;
