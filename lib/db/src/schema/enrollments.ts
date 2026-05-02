import { pgTable, serial, integer, timestamp, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const enrollmentStatusEnum = pgEnum("enrollment_status", ["pending", "approved", "rejected", "active", "completed"]);

export const enrollmentsTable = pgTable("enrollments", {
  id: serial("id").primaryKey(),
  courseId: integer("course_id").notNull(),
  studentId: integer("student_id").notNull(),
  status: enrollmentStatusEnum("status").notNull().default("pending"),
  enrolledAt: timestamp("enrolled_at").notNull().defaultNow(),
  approvedAt: timestamp("approved_at"),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const insertEnrollmentSchema = createInsertSchema(enrollmentsTable).omit({ id: true, enrolledAt: true, updatedAt: true });
export type InsertEnrollment = z.infer<typeof insertEnrollmentSchema>;
export type Enrollment = typeof enrollmentsTable.$inferSelect;
