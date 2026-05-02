import { pgTable, serial, text, integer, timestamp, pgEnum, boolean, numeric } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const courseStatusEnum = pgEnum("course_status", ["draft", "published", "archived"]);

export const coursesTable = pgTable("courses", {
  id: serial("id").primaryKey(),
  roomId: integer("room_id").notNull(),
  title: text("title").notNull(),
  description: text("description"),
  thumbnailUrl: text("thumbnail_url"),
  status: courseStatusEnum("status").notNull().default("draft"),
  dripEnabled: boolean("drip_enabled").notNull().default(false),
  dripIntervalDays: integer("drip_interval_days"),
  price: numeric("price", { precision: 10, scale: 2 }),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const insertCourseSchema = createInsertSchema(coursesTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertCourse = z.infer<typeof insertCourseSchema>;
export type Course = typeof coursesTable.$inferSelect;
