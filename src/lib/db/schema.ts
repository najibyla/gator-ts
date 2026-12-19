import { pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";

// Toutes les tables du projet sont definies ici. Drizzle reste proche du SQL :
// chaque appel correspond a une contrainte de colonne.
export const users = pgTable("users", {
  id: uuid("id").primaryKey().defaultRandom().notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at")
    .notNull()
    .defaultNow()
    // $onUpdate remet le champ a jour a chaque ecriture de la ligne, cote
    // Drizzle -- un UPDATE lance directement en psql ne le declenchera pas.
    .$onUpdate(() => new Date()),
  name: text("name").notNull().unique(),
});

export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;
