import { sql } from "drizzle-orm";
import { pgTable, text, varchar, json, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const schemes = pgTable("schemes", {
  id: varchar("id").primaryKey(),
  title: text("title").notNull(),
  category: text("category").notNull(),
  type: text("type").notNull(),
  description: text("description").notNull(),
  benefits: json("benefits").$type<string[]>().notNull(),
  eligibility: json("eligibility").$type<string[]>().notNull(),
  documents: json("documents").$type<string[]>().notNull(),
  applicationProcess: json("application_process").$type<string[]>().notNull(),
  officialWebsite: text("official_website"),
  helpline: text("helpline"),
  targetGroup: text("target_group").notNull(),
  ageRange: text("age_range"),
  maxIncome: integer("max_income"),
  documentsRequired: integer("documents_required"),
  status: text("status").notNull().default("active")
});

export const userProfiles = pgTable("user_profiles", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  occupation: text("occupation").notNull(),
  category: text("category").notNull(),
  language: text("language").notNull().default("en"),
  age: integer("age"),
  income: integer("income")
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export const insertSchemeSchema = createInsertSchema(schemes).omit({
  id: true,
});

export const insertUserProfileSchema = createInsertSchema(userProfiles).omit({
  id: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type Scheme = typeof schemes.$inferSelect;
export type InsertScheme = z.infer<typeof insertSchemeSchema>;
export type UserProfile = typeof userProfiles.$inferSelect;
export type InsertUserProfile = z.infer<typeof insertUserProfileSchema>;
