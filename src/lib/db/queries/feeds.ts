import { eq } from "drizzle-orm";

import { db } from "../index.js";
import { feeds, users } from "../schema.js";

export async function createFeed(name: string, url: string, userId: string) {
  const [result] = await db
    .insert(feeds)
    .values({ name: name, url: url, userId: userId })
    .returning();
  return result;
}

// Les flux avec le nom de leur createur : une jointure plutot que deux
// requetes, pour que la liste soit coherente a un instant donne.
export async function getFeedsWithUsers() {
  return db
    .select({
      name: feeds.name,
      url: feeds.url,
      userName: users.name,
    })
    .from(feeds)
    .innerJoin(users, eq(feeds.userId, users.id));
}

// Recherche d'un flux par son URL : c'est l'URL qu'un utilisateur connait,
// pas l'identifiant interne.
export async function getFeedByURL(url: string) {
  const [result] = await db.select().from(feeds).where(eq(feeds.url, url));
  return result;
}
