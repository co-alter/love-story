import {
  pgTable,
  serial,
  text,
  varchar,
  timestamp,
  boolean,
  date,
} from "drizzle-orm/pg-core";

// 情侣基本设置（两人名字、恋爱纪念日）
export const settings = pgTable("settings", {
  id: serial("id").primaryKey(),
  girlName: varchar("girl_name", { length: 100 }).notNull().default("她"),
  boyName: varchar("boy_name", { length: 100 }).notNull().default("他"),
  anniversary: date("anniversary").notNull().default("2024-01-01"),
  loveQuote: text("love_quote")
    .notNull()
    .default("愿我们的故事，温柔且漫长。"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// 恋爱回忆时间轴
export const memories = pgTable("memories", {
  id: serial("id").primaryKey(),
  title: varchar("title", { length: 200 }).notNull(),
  content: text("content").notNull().default(""),
  memoryDate: date("memory_date").notNull(),
  location: varchar("location", { length: 200 }).notNull().default(""),
  mood: varchar("mood", { length: 20 }).notNull().default("💕"),
  imageUrl: text("image_url").notNull().default(""),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// 心愿清单 / 一起想做的事
export const wishes = pgTable("wishes", {
  id: serial("id").primaryKey(),
  title: varchar("title", { length: 200 }).notNull(),
  done: boolean("done").notNull().default(false),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export type Setting = typeof settings.$inferSelect;
export type Memory = typeof memories.$inferSelect;
export type Wish = typeof wishes.$inferSelect;
