import { Router } from "express";
import { db } from "@workspace/db";
import { pollsTable, pollVotesTable, usersTable } from "@workspace/db";
import { eq, and, count } from "drizzle-orm";
import { authenticate, requireRole, AuthRequest } from "../middlewares/auth.js";

const router = Router();

router.get("/polls/:roomId", authenticate, async (req: AuthRequest, res) => {
  const roomId = parseInt(req.params.roomId);
  const polls = await db
    .select()
    .from(pollsTable)
    .where(eq(pollsTable.roomId, roomId))
    .orderBy(pollsTable.createdAt);

  const pollsWithVotes = await Promise.all(
    polls.map(async (poll) => {
      const votes = await db
        .select()
        .from(pollVotesTable)
        .where(eq(pollVotesTable.pollId, poll.id));

      const myVote = req.userId
        ? votes.find((v) => v.studentId === req.userId)
        : undefined;

      const options = (poll.options as string[]).map((label, i) => ({
        label,
        votes: votes.filter((v) => v.optionIndex === i).length,
      }));

      return {
        ...poll,
        options,
        totalVotes: votes.length,
        myVote: myVote?.optionIndex ?? null,
      };
    })
  );

  res.json(pollsWithVotes);
});

router.post("/polls/:roomId", authenticate, requireRole("super_admin", "room_admin"), async (req: AuthRequest, res) => {
  const roomId = parseInt(req.params.roomId);
  const { question, options, expiresAt } = req.body;

  if (!question?.trim() || !Array.isArray(options) || options.length < 2) {
    res.status(400).json({ error: "question and at least 2 options required" });
    return;
  }

  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, req.userId!)).limit(1);
  if (!user) { res.status(404).json({ error: "User not found" }); return; }

  const [poll] = await db.insert(pollsTable).values({
    roomId,
    authorId: req.userId!,
    authorName: user.name,
    question: question.trim(),
    options: options.map((o: string) => o.trim()),
    expiresAt: expiresAt ? new Date(expiresAt) : null,
  }).returning();

  res.status(201).json({ ...poll, options: (poll.options as string[]).map((label, i) => ({ label, votes: 0 })), totalVotes: 0, myVote: null });
});

router.post("/polls/:roomId/:pollId/vote", authenticate, requireRole("student"), async (req: AuthRequest, res) => {
  const pollId = parseInt(req.params.pollId);
  const { optionIndex } = req.body;

  if (optionIndex === undefined || optionIndex === null) {
    res.status(400).json({ error: "optionIndex required" });
    return;
  }

  const [poll] = await db.select().from(pollsTable).where(eq(pollsTable.id, pollId)).limit(1);
  if (!poll) { res.status(404).json({ error: "Poll not found" }); return; }
  if (optionIndex < 0 || optionIndex >= (poll.options as string[]).length) {
    res.status(400).json({ error: "Invalid option" }); return;
  }
  if (poll.expiresAt && new Date() > poll.expiresAt) {
    res.status(400).json({ error: "Poll has expired" }); return;
  }

  const existing = await db
    .select()
    .from(pollVotesTable)
    .where(and(eq(pollVotesTable.pollId, pollId), eq(pollVotesTable.studentId, req.userId!)))
    .limit(1);

  if (existing.length > 0) {
    res.status(409).json({ error: "Already voted" }); return;
  }

  await db.insert(pollVotesTable).values({
    pollId,
    studentId: req.userId!,
    optionIndex,
  });

  res.status(201).json({ ok: true });
});

router.delete("/polls/:roomId/:pollId", authenticate, requireRole("super_admin", "room_admin"), async (req, res) => {
  const pollId = parseInt(req.params.pollId);
  await db.delete(pollVotesTable).where(eq(pollVotesTable.pollId, pollId));
  await db.delete(pollsTable).where(eq(pollsTable.id, pollId));
  res.status(204).send();
});

export default router;
