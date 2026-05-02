import { Router } from "express";
import { db } from "@workspace/db";
import { coursesTable, lessonsTable, quizzesTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { authenticate, requireRole, AuthRequest } from "../middlewares/auth.js";
import Anthropic from "@anthropic-ai/sdk";

const router = Router();
const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

// Alias: POST /ai/chat  (frontend general AI tutor without courseId)
router.post("/ai/chat", authenticate, async (req: AuthRequest, res) => {
  const { message, history = [], courseId } = req.body;
  if (!message) { res.status(400).json({ error: "message required" }); return; }

  let systemPrompt = `You are Abdullah Academy's AI Study Companion — a helpful, encouraging tutor for Islamic and academic education. Answer questions clearly and concisely.`;

  if (courseId) {
    const cid = parseInt(String(courseId));
    const [course] = await db.select().from(coursesTable).where(eq(coursesTable.id, cid)).limit(1);
    if (course) {
      const lessons = await db.select().from(lessonsTable).where(eq(lessonsTable.courseId, cid)).orderBy(lessonsTable.orderIndex);
      const courseContext = lessons.map(l => `Lesson "${l.title}": ${l.content ?? "(video/PDF lesson)"}`).join("\n\n");
      systemPrompt = `You are an AI Study Companion for the course "${course.title}". Reference lesson names when relevant.\n\nCOURSE CONTENT:\n${courseContext}`;
    }
  }

  try {
    const messages = [
      ...history.map((h: { role: string; content: string }) => ({ role: h.role as "user" | "assistant", content: h.content })),
      { role: "user" as const, content: message },
    ];
    const response = await anthropic.messages.create({ model: "claude-opus-4-5", max_tokens: 1024, system: systemPrompt, messages });
    const reply = response.content[0].type === "text" ? response.content[0].text : "";
    res.json({ reply, sources: [] });
  } catch (err) {
    req.log.error({ err }, "AI chat error");
    res.status(500).json({ error: "AI service unavailable. Please ensure the ANTHROPIC_API_KEY is configured." });
  }
});

router.post("/ai/chat/:courseId", authenticate, async (req: AuthRequest, res) => {
  const courseId = parseInt(req.params.courseId);
  const { message, history = [] } = req.body;

  if (!message) { res.status(400).json({ error: "message required" }); return; }

  const [course] = await db.select().from(coursesTable).where(eq(coursesTable.id, courseId)).limit(1);
  if (!course) { res.status(404).json({ error: "Course not found" }); return; }

  const lessons = await db.select().from(lessonsTable).where(eq(lessonsTable.courseId, courseId)).orderBy(lessonsTable.orderIndex);

  const courseContext = lessons.map(l =>
    `Lesson "${l.title}": ${l.content ?? "(video/PDF lesson - no text content)"}`
  ).join("\n\n");

  const systemPrompt = `You are an AI Study Companion for the course "${course.title}". 
You can ONLY answer questions based on the course content below. If a question is outside this material, politely say so.
Always reference which lesson your answer comes from.

COURSE CONTENT:
${courseContext}`;

  try {
    const messages = [
      ...history.map((h: { role: string; content: string }) => ({ role: h.role as "user" | "assistant", content: h.content })),
      { role: "user" as const, content: message },
    ];

    const response = await anthropic.messages.create({
      model: "claude-opus-4-5",
      max_tokens: 1024,
      system: systemPrompt,
      messages,
    });

    const reply = response.content[0].type === "text" ? response.content[0].text : "";

    // Try to extract source lessons from the reply
    const sources = lessons
      .filter(l => reply.toLowerCase().includes(l.title.toLowerCase()))
      .slice(0, 3)
      .map(l => ({
        lessonTitle: l.title,
        excerpt: l.content ? l.content.substring(0, 150) + "..." : "(video/PDF lesson)",
      }));

    res.json({ reply, sources });
  } catch (err) {
    req.log.error({ err }, "AI chat error");
    res.status(500).json({ error: "AI service unavailable" });
  }
});

// Alias: POST /ai/generate-quiz  — courseId in body
router.post("/ai/generate-quiz", authenticate, requireRole("super_admin", "room_admin"), async (req: AuthRequest, res) => {
  const { courseId: cid, numQuestions = 5 } = req.body;
  if (!cid) { res.status(400).json({ error: "courseId required" }); return; }
  const courseId = parseInt(String(cid));

  const [course] = await db.select().from(coursesTable).where(eq(coursesTable.id, courseId)).limit(1);
  if (!course) { res.status(404).json({ error: "Course not found" }); return; }

  const lessons = await db.select().from(lessonsTable).where(eq(lessonsTable.courseId, courseId));
  const courseContent = lessons.map(l => `${l.title}: ${l.content ?? ""}`).join("\n\n");

  try {
    const response = await anthropic.messages.create({
      model: "claude-opus-4-5",
      max_tokens: 2048,
      messages: [{
        role: "user",
        content: `Generate ${numQuestions} multiple-choice quiz questions for the course "${course.title}".
Based on this content:
${courseContent}

Return ONLY a JSON array with this exact structure:
[{"question": "...", "options": ["A", "B", "C", "D"], "correctIndex": 0, "explanation": "..."}]`,
      }],
    });

    const text = response.content[0].type === "text" ? response.content[0].text : "[]";
    const jsonMatch = text.match(/\[[\s\S]*\]/);
    const questions = jsonMatch ? JSON.parse(jsonMatch[0]) : [];

    const [quiz] = await db.insert(quizzesTable).values({
      courseId, title: `AI-Generated Quiz: ${course.title}`, questions,
    }).returning();

    res.json({ id: quiz.id, courseId: quiz.courseId, title: quiz.title, questions: quiz.questions, createdAt: quiz.createdAt });
  } catch (err) {
    req.log.error({ err }, "AI quiz generation error");
    res.status(500).json({ error: "AI service unavailable" });
  }
});

router.post("/ai/generate-quiz/:courseId", authenticate, requireRole("super_admin", "room_admin"), async (req: AuthRequest, res) => {
  const courseId = parseInt(req.params.courseId);
  const { numQuestions = 5 } = req.body;

  const [course] = await db.select().from(coursesTable).where(eq(coursesTable.id, courseId)).limit(1);
  if (!course) { res.status(404).json({ error: "Course not found" }); return; }

  const lessons = await db.select().from(lessonsTable).where(eq(lessonsTable.courseId, courseId));
  const courseContent = lessons.map(l => `${l.title}: ${l.content ?? ""}`).join("\n\n");

  try {
    const response = await anthropic.messages.create({
      model: "claude-opus-4-5",
      max_tokens: 2048,
      messages: [{
        role: "user",
        content: `Generate ${numQuestions} multiple-choice quiz questions for the course "${course.title}".
Based on this content:
${courseContent}

Return ONLY a JSON array with this exact structure:
[{"question": "...", "options": ["A", "B", "C", "D"], "correctIndex": 0, "explanation": "..."}]`,
      }],
    });

    const text = response.content[0].type === "text" ? response.content[0].text : "[]";
    const jsonMatch = text.match(/\[[\s\S]*\]/);
    const questions = jsonMatch ? JSON.parse(jsonMatch[0]) : [];

    const [quiz] = await db.insert(quizzesTable).values({
      courseId,
      title: `AI-Generated Quiz: ${course.title}`,
      questions,
    }).returning();

    res.json({ id: quiz.id, courseId: quiz.courseId, title: quiz.title, questions: quiz.questions, createdAt: quiz.createdAt });
  } catch (err) {
    req.log.error({ err }, "AI quiz generation error");
    res.status(500).json({ error: "AI service unavailable" });
  }
});

export default router;
