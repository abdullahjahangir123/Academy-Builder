import { Router, type IRouter } from "express";
import healthRouter from "./health.js";
import authRouter from "./auth.js";
import usersRouter from "./users.js";
import roomsRouter from "./rooms.js";
import coursesRouter from "./courses.js";
import lessonsRouter from "./lessons.js";
import enrollmentsRouter from "./enrollments.js";
import quizzesRouter from "./quizzes.js";
import meetingsRouter from "./meetings.js";
import attendanceRouter from "./attendance.js";
import referralsRouter from "./referrals.js";
import aiRouter from "./ai.js";
import dashboardRouter from "./dashboard.js";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(usersRouter);
router.use(roomsRouter);
router.use(coursesRouter);
router.use(lessonsRouter);
router.use(enrollmentsRouter);
router.use(quizzesRouter);
router.use(meetingsRouter);
router.use(attendanceRouter);
router.use(referralsRouter);
router.use(aiRouter);
router.use(dashboardRouter);

export default router;
