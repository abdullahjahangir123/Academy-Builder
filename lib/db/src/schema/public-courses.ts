import { pgTable, serial, text, boolean, integer, timestamp, jsonb } from "drizzle-orm/pg-core";

export const publicCoursesTable = pgTable("public_courses", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  slug: text("slug").notNull().unique(),
  category: text("category").notNull().default("Development"),
  description: text("description").notNull().default(""),
  duration: text("duration").notNull().default("3 months"),
  price: integer("price").notNull().default(0),
  thumbnailGrad: text("thumbnail_grad").notNull().default("from-blue-600 to-blue-800"),
  thumbnailIcon: text("thumbnail_icon").notNull().default("💻"),
  admissionOpen: boolean("admission_open").notNull().default(true),
  outcomes: jsonb("outcomes").notNull().default([]),
  curriculum: jsonb("curriculum").notNull().default([]),
  sortOrder: integer("sort_order").notNull().default(0),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export type PublicCourse = typeof publicCoursesTable.$inferSelect;
