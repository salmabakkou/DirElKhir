import { pgTable, timestamp, uuid, text, uniqueIndex } from "drizzle-orm/pg-core";
import { needs } from "./needs";
import { user } from "./auth/user";

export const participations = pgTable(
  "participations",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    needId: uuid("need_id")
      .notNull()
      .references(() => needs.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => ({
    userNeedUnique: uniqueIndex("participations_user_need_unique").on(
      table.userId,
      table.needId,
    ),
  }),
);

export type Participation = typeof participations.$inferSelect;

