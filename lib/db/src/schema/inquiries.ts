import { pgTable, serial, text, timestamp } from "drizzle-orm/pg-core";

export const inquiriesTable = pgTable("contact_inquiries", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull(),
  message: text("message").notNull(),
  status: text("status").notNull().default("NEW"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export type Inquiry = typeof inquiriesTable.$inferSelect;
