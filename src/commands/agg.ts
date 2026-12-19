import {
  getNextFeedToFetch,
  markFeedFetched,
} from "../lib/db/queries/feeds.js";
import { createPost } from "../lib/db/queries/posts.js";
import { fetchFeed } from "../lib/rss.js";

// Durees acceptees : 500ms, 30s, 1m, 2h.
const DURATION_PATTERN = /^(\d+)(ms|s|m|h)$/;

const UNIT_IN_MS: Record<string, number> = {
  ms: 1,
  s: 1000,
  m: 60 * 1000,
  h: 60 * 60 * 1000,
};

export function parseDuration(durationStr: string): number {
  const match = durationStr.match(DURATION_PATTERN);
  if (!match) {
    throw new Error(
      `invalid duration: ${durationStr} (expected something like 1s, 1m or 1h)`,
    );
  }
  const amount = Number(match[1]);
  const unit = UNIT_IN_MS[match[2]!]!;
  if (amount <= 0) {
    throw new Error("duration must be greater than zero");
  }
  return amount * unit;
}

// Recupere un seul flux par appel : celui qui a ete vu il y a le plus
// longtemps. Appele en boucle, cela fait tourner tous les flux equitablement.
export async function scrapeFeeds(): Promise<void> {
  const feed = await getNextFeedToFetch();
  if (!feed) {
    console.log("No feeds to fetch");
    return;
  }

  // Marque avant de recuperer : meme si la requete echoue, le flux passe en
  // fin de file au lieu d'etre retente indefiniment et de bloquer les autres.
  await markFeedFetched(feed.id);
  console.log(`Fetching ${feed.name} (${feed.url})`);

  const rssFeed = await fetchFeed(feed.url);
  for (const item of rssFeed.channel.item) {
    await createPost({
      title: item.title,
      url: item.link,
      description: item.description,
      publishedAt: parsePublishedAt(item.pubDate),
      feedId: feed.id,
    });
  }
  console.log(`  ${rssFeed.channel.item.length} post(s) saved`);
}

// Les flux ne s'accordent pas sur le format de date. Date accepte RFC 822 et
// ISO 8601 ; tout le reste donne NaN, qu'on remplace par null plutot que de
// stocker une date invalide.
function parsePublishedAt(pubDate: string): Date | null {
  const parsed = new Date(pubDate);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

export async function handlerAgg(
  cmdName: string,
  ...args: string[]
): Promise<void> {
  if (args.length === 0) {
    throw new Error(`usage: ${cmdName} <time_between_reqs>`);
  }

  const timeBetweenRequests = parseDuration(args[0]!);
  console.log(`Collecting feeds every ${args[0]}`);

  // Premier passage immediat, puis a intervalle regulier. Les erreurs sont
  // attrapees : une panne reseau ne doit pas arreter l'agregateur.
  scrapeFeeds().catch(handleError);
  const interval = setInterval(() => {
    scrapeFeeds().catch(handleError);
  }, timeBetweenRequests);

  // La promesse maintient le processus en vie jusqu'a l'interruption ; sans
  // elle, main sortirait aussitot apres avoir pose l'intervalle.
  await new Promise<void>((resolve) => {
    process.on("SIGINT", () => {
      console.log("Shutting down feed aggregator...");
      clearInterval(interval);
      resolve();
    });
  });
}

function handleError(err: unknown): void {
  console.error(err instanceof Error ? err.message : String(err));
}
