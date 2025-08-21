import { sql } from "drizzle-orm";
import { pgTable, text, varchar, json, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Reusable schema for translated text (e.g., title, description)
const translationSchema = z.object({
  en: z.string(),
  hi: z.string(),
  ta: z.string(),
  te: z.string(),
});

// Reusable schema for translated arrays of text (e.g., benefits, eligibility, keywords)
const translationArraySchema = z.object({
  en: z.array(z.string()),
  hi: z.array(z.string()),
  ta: z.array(z.string()),
  te: z.array(z.string()),
});

// Define the User table (unchanged)
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

// UPDATED: The Scheme table now supports multiple languages and an image field
export const schemes = pgTable("schemes", {
  id: varchar("id").primaryKey(),
  title: json("title").$type<z.infer<typeof translationSchema>>().notNull(),
  type: json("type").$type<z.infer<typeof translationSchema>>().notNull(),
  description: json("description").$type<z.infer<typeof translationSchema>>().notNull(),
  benefits: json("benefits").$type<z.infer<typeof translationArraySchema>>().notNull(),
  eligibility: json("eligibility").$type<z.infer<typeof translationArraySchema>>().notNull(),
  documents: json("documents").$type<z.infer<typeof translationArraySchema>>().notNull(),
  applicationProcess: json("application_process").$type<z.infer<typeof translationArraySchema>>().notNull(),
  keywords: json("keywords").$type<z.infer<typeof translationArraySchema>>().notNull(),
  
  category: text("category").notNull(),
  officialWebsite: text("official_website"),
  helpline: text("helpline"),
  image: text("image"),
  targetGroup: text("target_group").notNull(),
  ageRange: text("age_range"),
  maxIncome: integer("max_income"),
  documentsRequired: integer("documents_required"),
  status: text("status").notNull().default("active"),
});

// Define the User Profile table
export const userProfiles = pgTable("user_profiles", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  occupation: text("occupation").notNull(),
  category: text("category").notNull(),
  language: text("language").notNull().default("en"),
  age: integer("age"),
  income: integer("income")
});

// Zod schemas and types will automatically update based on the table changes above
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