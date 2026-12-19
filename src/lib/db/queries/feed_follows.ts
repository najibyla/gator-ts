import { and, eq } from "drizzle-orm";

import { db } from "../index.js";
import { feedFollows, feeds, users } from "../schema.js";

// Insere l'abonnement, puis le relit joint aux noms du flux et de
// l'utilisateur : l'appelant a besoin des noms, pas des identifiants.
export async function createFeedFollow(userId: string, feedId: string) {
  const [newFeedFollow] = await db
    .insert(feedFollows)
    .values({ userId: userId, feedId: feedId })
    .returning();
  if (!newFeedFollow) {
    return undefined;
  }

  const [result] = await db
    .select({
      id: feedFollows.id,
      createdAt: feedFollows.createdAt,
      updatedAt: feedFollows.updatedAt,
      feedName: feeds.name,
      userName: users.name,
    })
    .from(feedFollows)
    .innerJoin(feeds, eq(feedFollows.feedId, feeds.id))
    .innerJoin(users, eq(feedFollows.userId, users.id))
    .where(eq(feedFollows.id, newFeedFollow.id));
  return result;
}

// Tous les abonnements d'un utilisateur, avec les noms.
export async function getFeedFollowsForUser(userId: string) {
  return db
    .select({
      id: feedFollows.id,
      feedName: feeds.name,
      userName: users.name,
    })
    .from(feedFollows)
    .innerJoin(feeds, eq(feedFollows.feedId, feeds.id))
    .innerJoin(users, eq(feedFollows.userId, users.id))
    .where(eq(feedFollows.userId, userId));
}

// Supprime l'abonnement d'un utilisateur a un flux donne. Les deux conditions
// sont dans la requete : impossible de supprimer l'abonnement d'un autre.
export async function deleteFeedFollow(userId: string, feedId: string) {
  const [result] = await db
    .delete(feedFollows)
    .where(and(eq(feedFollows.userId, userId), eq(feedFollows.feedId, feedId)))
    .returning();
  return result;
}

// Desabonnement par la combinaison utilisateur + URL de flux. La jointure se
// fait dans la requete : une seule operation, et impossible de supprimer
// l'abonnement de quelqu'un d'autre.
export async function deleteFeedFollowByURL(userId: string, url: string) {
  const [feed] = await db.select().from(feeds).where(eq(feeds.url, url));
  if (!feed) {
    return undefined;
  }

  const [result] = await db
    .delete(feedFollows)
    .where(and(eq(feedFollows.userId, userId), eq(feedFollows.feedId, feed.id)))
    .returning();
  return result;
}
