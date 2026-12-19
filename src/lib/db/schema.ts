import { pgTable, text, timestamp, unique, uuid } from "drizzle-orm/pg-core";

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

export const feeds = pgTable("feeds", {
  id: uuid("id").primaryKey().defaultRandom().notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at")
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
  name: text("name").notNull(),
  // Unique : on ne veut pas telecharger deux fois les memes articles.
  url: text("url").notNull().unique(),
  // ON DELETE CASCADE : supprimer un utilisateur supprime ses flux, plutot que
  // de laisser des lignes orphelines. C'est aussi ce qui fait que la commande
  // reset vide les flux en meme temps que les utilisateurs.
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  // Nullable : null signifie « jamais recupere », ce que le tri NULLS FIRST
  // fait passer en premier.
  lastFetchedAt: timestamp("last_fetched_at"),
});

export type Feed = typeof feeds.$inferSelect;
export type NewFeed = typeof feeds.$inferInsert;

// Table de jonction : une relation plusieurs-a-plusieurs entre utilisateurs et
// flux. Creer une ligne, c'est suivre un flux ; la supprimer, c'est s'en
// desabonner.
export const feedFollows = pgTable(
  "feed_follows",
  {
    id: uuid("id").primaryKey().defaultRandom().notNull(),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at")
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    feedId: uuid("feed_id")
      .notNull()
      .references(() => feeds.id, { onDelete: "cascade" }),
  },
  // Contrainte d'unicite sur la paire : on ne veut pas de doublon d'abonnement.
  (table) => [unique("feed_follows_user_feed_unique").on(table.userId, table.feedId)],
);

export type FeedFollow = typeof feedFollows.$inferSelect;

// Un article d'un flux. L'URL est unique : le meme article ne sera pas stocke
// deux fois, meme si le scraper repasse sur le flux.
export const posts = pgTable("posts", {
  id: uuid("id").primaryKey().defaultRandom().notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at")
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
  title: text("title").notNull(),
  url: text("url").notNull().unique(),
  // Nullable : certains flux omettent la description ou la date.
  description: text("description"),
  publishedAt: timestamp("published_at"),
  feedId: uuid("feed_id")
    .notNull()
    .references(() => feeds.id, { onDelete: "cascade" }),
});

export type Post = typeof posts.$inferSelect;
export type NewPost = typeof posts.$inferInsert;
