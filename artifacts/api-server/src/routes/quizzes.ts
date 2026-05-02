import { Router } from "express";
import { db } from "@workspace/db";
import { quizzesTable, quizSubmissionsTable, usersTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { authenticate, requireRole, AuthRequest } from "../middlewares/auth.js";

const router = Router();

// Alias: GET /quizzes?courseId=X  (used by frontend)
router.get("/quizzes", authenticate, async (req, res) => {
  const courseId = req.query.courseId ? parseInt(req.query.courseId as string) : null;
  if (!courseId) { res.json({ quizzes: [] }); return; }
  const quizzes = await db.select().from(quizzesTable).where(eq(quizzesTable.courseId, courseId));
  res.json({
    quizzes: quizzes.map(q => ({
      id: q.id, courseId: q.courseId, title: q.title, questions: q.questions, createdAt: q.createdAt,
    })),
  });
});

// GET /quizzes/:id — fetch single quiz for quiz page
router.get("/quizzes/:quizId", authenticate, async (req, res) => {
  const quizId = parseInt(req.params.quizId);
  const [quiz] = await db.select().from(quizzesTable).where(eq(quizzesTable.id, quizId)).limit(1);
  if (!quiz) { res.status(404).json({ error: "Quiz not found" }); return; }
  res.json({
    quiz: { id: quiz.id, courseId: quiz.courseId, title: quiz.title, questions: quiz.questions, createdAt: quiz.createdAt },
  });
});

router.get("/courses/:courseId/quizzes", authenticate, async (req, res) => {
  const courseId = parseInt(req.params.courseId);
  const quizzes = await db.select().from(quizzesTable).where(eq(quizzesTable.courseId, courseId));
  res.json(quizzes.map(q => ({
    id: q.id,
    courseId: q.courseId,
    title: q.title,
    questions: q.questions,
    createdAt: q.createdAt,
  })));
});

router.post("/courses/:courseId/quizzes", authenticate, requireRole("super_admin", "room_admin"), async (req: AuthRequest, res) => {
  const courseId = parseInt(req.params.courseId);
  const { title, questions, aiGenerate } = req.body;
  if (!title) { res.status(400).json({ error: "title required" }); return; }

  const [quiz] = await db.insert(quizzesTable).values({
    courseId,
    title,
    questions: questions || [],
  }).returning();

  res.status(201).json({
    id: quiz.id,
    courseId: quiz.courseId,
    title: quiz.title,
    questions: quiz.questions,
    createdAt: quiz.createdAt,
  });
});

router.post("/quizzes/:quizId/submit", authenticate, requireRole("student"), async (req: AuthRequest, res) => {
  const quizId = parseInt(req.params.quizId);
  const studentId = req.userId!;
  const { answers } = req.body as { answers: number[] };

  const [quiz] = await db.select().from(quizzesTable).where(eq(quizzesTable.id, quizId)).limit(1);
  if (!quiz) { res.status(404).json({ error: "Quiz not found" }); return; }

  const questions = quiz.questions as Array<{ question: string; options: string[]; correctIndex: number; explanation?: string }>;
  let score = 0;
  const feedback: Array<{ correct: boolean; explanation?: string }> = [];

  for (let i = 0; i < questions.length; i++) {
    const correct = answers[i] === questions[i].correctIndex;
    if (correct) score++;
    feedback.push({ correct, explanation: questions[i].explanation });
  }

  const total = questions.length;
  const percentage = total > 0 ? Math.round((score / total) * 100) : 0;
  const passed = percentage >= 70;
  const pointsEarned = passed ? score * 5 : score * 2;

  await db.insert(quizSubmissionsTable).values({
    quizId, studentId, answers,
    score, total, percentage, passed: passed ? 1 : 0, pointsEarned,
  });

  // Award points
  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, studentId)).limit(1);
  if (user) {
    await db.update(usersTable).set({ points: user.points + pointsEarned, updatedAt: new Date() }).where(eq(usersTable.id, studentId));
  }

  res.json({ quizId, score, total, percentage, passed, pointsEarned, feedback });
});

export default router;
