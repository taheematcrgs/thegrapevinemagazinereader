import { pgTable, text, serial, boolean, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const categoriesTable = pgTable("categories", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  color: text("color").notNull().default("#6366f1"),
});

export const articlesTable = pgTable("articles", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  excerpt: text("excerpt").notNull(),
  content: text("content").notNull(),
  author: text("author").notNull(),
  categoryId: integer("category_id").notNull().references(() => categoriesTable.id),
  publishedAt: timestamp("published_at").notNull().defaultNow(),
  featured: boolean("featured").notNull().default(false),
  coverImage: text("cover_image"),
  readingTime: integer("reading_time"),
});

export const commentsTable = pgTable("comments", {
  id: serial("id").primaryKey(),
  articleId: integer("article_id").notNull().references(() => articlesTable.id, { onDelete: "cascade" }),
  authorName: text("author_name").notNull(),
  content: text("content").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  approved: boolean("approved").notNull().default(true),
});

export const siteSettingsTable = pgTable("site_settings", {
  id: serial("id").primaryKey(),
  siteName: text("site_name").notNull().default("The Grapevine"),
  tagline: text("tagline").notNull().default("The official school magazine"),
  schoolName: text("school_name").notNull().default("Colchester Royal Grammar School"),
  accentColor: text("accent_color").notNull().default("#e11d48"),
  aboutText: text("about_text").notNull().default("Written, edited, and published by the students, for the students."),
  navItems: text("nav_items").notNull().default("[]"),
  logoLetter: text("logo_letter").notNull().default("G"),
  logoImageUrl: text("logo_image_url"),
  latestSectionTitle: text("latest_section_title").notNull().default("Latest Stories"),
  heroTagline: text("hero_tagline").notNull().default(""),
});

export const insertCategorySchema = createInsertSchema(categoriesTable).omit({ id: true });
export const insertArticleSchema = createInsertSchema(articlesTable).omit({ id: true, publishedAt: true });
export const insertCommentSchema = createInsertSchema(commentsTable).omit({ id: true, createdAt: true, approved: true });

export type InsertCategory = z.infer<typeof insertCategorySchema>;
export type Category = typeof categoriesTable.$inferSelect;
export type InsertArticle = z.infer<typeof insertArticleSchema>;
export type Article = typeof articlesTable.$inferSelect;
export type Comment = typeof commentsTable.$inferSelect;
export type SiteSettings = typeof siteSettingsTable.$inferSelect;
