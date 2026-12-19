import {
  createFeedFollow,
  deleteFeedFollowByURL,
  getFeedFollowsForUser,
} from "../lib/db/queries/feed_follows.js";
import {
  createFeed,
  getFeedByURL,
  getFeedsWithUsers,
} from "../lib/db/queries/feeds.js";
import { getPostsForUser } from "../lib/db/queries/posts.js";
import type { Feed, User } from "../lib/db/schema.js";

export async function handlerAddFeed(
  cmdName: string,
  user: User,
  ...args: string[]
): Promise<void> {
  if (args.length < 2) {
    throw new Error(`usage: ${cmdName} <name> <url>`);
  }

  const feed = await createFeed(args[0]!, args[1]!, user.id);
  if (!feed) {
    throw new Error("could not create feed");
  }

  printFeed(feed, user);

  // Ajouter un flux implique de le suivre : sans cela, son createur serait le
  // seul a ne pas le voir dans « following ».
  const feedFollow = await createFeedFollow(user.id, feed.id);
  if (feedFollow) {
    console.log(`* Followed:      ${feedFollow.feedName} by ${feedFollow.userName}`);
  }
}

// Suit un flux deja present en base. L'URL est l'identifiant cote utilisateur.
export async function handlerFollow(
  cmdName: string,
  user: User,
  ...args: string[]
): Promise<void> {
  if (args.length === 0) {
    throw new Error(`usage: ${cmdName} <url>`);
  }

  const feed = await getFeedByURL(args[0]!);
  if (!feed) {
    throw new Error(`feed ${args[0]} does not exist`);
  }

  const feedFollow = await createFeedFollow(user.id, feed.id);
  if (!feedFollow) {
    throw new Error("could not follow feed");
  }

  console.log(`* Feed:          ${feedFollow.feedName}`);
  console.log(`* User:          ${feedFollow.userName}`);
}

// Liste les flux suivis par l'utilisateur courant.
export async function handlerFollowing(
  _cmdName: string,
  user: User,
): Promise<void> {
  const follows = await getFeedFollowsForUser(user.id);
  for (const follow of follows) {
    console.log(`* ${follow.feedName}`);
  }
}


export async function handlerFeeds(): Promise<void> {
  const allFeeds = await getFeedsWithUsers();

  for (const feed of allFeeds) {
    console.log(`* Name:          ${feed.name}`);
    console.log(`* URL:           ${feed.url}`);
    console.log(`* User:          ${feed.userName}`);
  }
}

// Les types Feed et User derivent du schema : ajouter une colonne les met a
// jour automatiquement.
export function printFeed(feed: Feed, user: User): void {
  console.log(`* ID:            ${feed.id}`);
  console.log(`* Created:       ${feed.createdAt}`);
  console.log(`* Updated:       ${feed.updatedAt}`);
  console.log(`* Name:          ${feed.name}`);
  console.log(`* URL:           ${feed.url}`);
  console.log(`* User:          ${user.name}`);
}

// Se desabonne d'un flux. Commande a session, donc passee par le middleware.
export async function handlerUnfollow(
  cmdName: string,
  user: User,
  ...args: string[]
): Promise<void> {
  if (args.length === 0) {
    throw new Error(`usage: ${cmdName} <url>`);
  }

  const url = args[0]!;
  const deleted = await deleteFeedFollowByURL(user.id, url);
  if (!deleted) {
    throw new Error(`${user.name} is not following ${url}`);
  }

  console.log(`${user.name} unfollowed ${url}`);
}

// Affiche les derniers articles des flux suivis. La limite est optionnelle.
export async function handlerBrowse(
  cmdName: string,
  user: User,
  ...args: string[]
): Promise<void> {
  let limit = 2;
  if (args.length > 0) {
    const parsed = Number(args[0]);
    if (!Number.isInteger(parsed) || parsed <= 0) {
      throw new Error(`usage: ${cmdName} [limit]`);
    }
    limit = parsed;
  }

  const userPosts = await getPostsForUser(user.id, limit);
  for (const post of userPosts) {
    console.log(`${post.publishedAt?.toLocaleString() ?? "unknown date"} from ${post.feedName}`);
    console.log(`--- ${post.title} ---`);
    console.log(`    ${post.description ?? ""}`);
    console.log(`Link: ${post.url}`);
    console.log("=====================================");
  }
}
