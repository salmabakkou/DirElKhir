import {
  integer,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";
import { user } from "./auth/user";

export const cityEnum = pgEnum("city", [
  "casablanca",
  "agadir",
  "marrakech",
  "rabat",
  "fes",
  "tanger",
  "autre",
]);

export const categoryEnum = pgEnum("category", [
  "nettoyage",
  "aide_scolaire",
  "don_urgent",
  "autre",
]);

export const statusEnum = pgEnum("need_status", ["open", "resolved"]);

export const needs = pgTable("needs", {
  id: uuid("id").primaryKey().defaultRandom(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  city: cityEnum("city").notNull(),
  category: categoryEnum("category").notNull(),
  whatsappNumber: text("whatsapp_number").notNull(),
  maxParticipants: integer("max_participants"),
  status: statusEnum("status").notNull().default("open"),
  createdByUserId: text("created_by_user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type Need = typeof needs.$inferSelect;

