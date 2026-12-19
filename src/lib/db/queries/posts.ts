import { desc, eq } from "drizzle-orm";

import { db } from "../index.js";
import { feedFollows, feeds, posts } from "../schema.js";
import type { NewPost } from "../schema.js";

// onConflictDoNothing sur l'URL : repasser sur un flux ne cree pas de doublon,
// et ne leve pas non plus. Le scraper peut donc tourner en boucle sans etat.
export async function createPost(post: NewPost) {
  const [result] = await db
    .insert(posts)
    .values(post)
    .onConflictDoNothing()
    .returning();
  return result;
}

// Les articles des flux suivis par un utilisateur, du plus recent au plus
// ancien. La limite est un parametre : la commande browse la fixe.
export async function getPostsForUser(userId: string, limit: number) {
  return db
    .select({
      title: posts.title,
      url: posts.url,
      description: posts.description,
      publishedAt: posts.publishedAt,
      feedName: feeds.name,
    })
    .from(posts)
    .innerJoin(feeds, eq(posts.feedId, feeds.id))
    .innerJoin(feedFollows, eq(feedFollows.feedId, feeds.id))
    .where(eq(feedFollows.userId, userId))
    .orderBy(desc(posts.publishedAt))
    .limit(limit);
}
