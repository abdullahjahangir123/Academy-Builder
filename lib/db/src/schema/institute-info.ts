import { pgTable, serial, text, timestamp } from "drizzle-orm/pg-core";

export const instituteInfoTable = pgTable("institute_info", {
  id: serial("id").primaryKey(),
  phone: text("phone").notNull(),
  email: text("email").notNull(),
  address: text("address").notNull(),
  hours: text("hours").notNull(),
  mapEmbed: text("map_embed").notNull(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export type InstituteInfo = typeof instituteInfoTable.$inferSelect;
