import { readConfig } from "../config.js";
import { createFeed, getFeedsWithUsers } from "../lib/db/queries/feeds.js";
import { getUser } from "../lib/db/queries/users.js";
import type { Feed, User } from "../lib/db/schema.js";

export async function handlerAddFeed(
  cmdName: string,
  ...args: string[]
): Promise<void> {
  if (args.length < 2) {
    throw new Error(`usage: ${cmdName} <name> <url>`);
  }

  // Le flux est rattache a l'utilisateur courant, lu depuis la configuration
  // puis verifie en base : la config pourrait citer un compte supprime.
  const currentUserName = readConfig().currentUserName;
  if (!currentUserName) {
    throw new Error("no user is logged in");
  }
  const user = await getUser(currentUserName);
  if (!user) {
    throw new Error(`user ${currentUserName} does not exist`);
  }

  const feed = await createFeed(args[0]!, args[1]!, user.id);
  if (!feed) {
    throw new Error("could not create feed");
  }

  printFeed(feed, user);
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
