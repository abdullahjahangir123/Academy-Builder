import { pgTable, serial, integer, text, boolean, timestamp } from "drizzle-orm/pg-core";

export const dailyCheckInsTable = pgTable("daily_check_ins", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  date: text("date").notNull(),
  status: text("status").notNull().default("present"),
  faceVerified: boolean("face_verified").notNull().default(false),
  markedAt: timestamp("marked_at").notNull().defaultNow(),
});

export type DailyCheckIn = typeof dailyCheckInsTable.$inferSelect;
