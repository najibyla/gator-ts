import { fetchFeed } from "../lib/rss.js";

// Flux de test du cours. Cette commande deviendra plus tard le service
// d'agregation en continu ; pour l'instant elle verifie juste l'analyse.
const TEST_FEED_URL = "https://www.wagslane.dev/index.xml";

export async function handlerAgg(): Promise<void> {
  const feed = await fetchFeed(TEST_FEED_URL);
  console.log(JSON.stringify(feed, null, 2));
}
