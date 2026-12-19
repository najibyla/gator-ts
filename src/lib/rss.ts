import { XMLParser } from "fast-xml-parser";

export type RSSItem = {
  title: string;
  link: string;
  description: string;
  pubDate: string;
};

export type RSSFeed = {
  channel: {
    title: string;
    link: string;
    description: string;
    item: RSSItem[];
  };
};

export async function fetchFeed(feedURL: string): Promise<RSSFeed> {
  const response = await fetch(feedURL, {
    headers: {
      // Usage courant : identifier son programme aupres du serveur.
      "User-Agent": "gator",
    },
  });
  const xml = await response.text();

  // processEntities desactive : certains flux depassent sinon la limite
  // d'entites du parseur.
  const parser = new XMLParser({ processEntities: false });
  const parsed = parser.parse(xml);

  const channel = parsed?.rss?.channel;
  if (!channel) {
    throw new Error("RSS feed is missing its channel field");
  }

  // Les trois metadonnees sont obligatoires : un flux sans titre ni lien n'est
  // pas exploitable.
  const { title, link, description } = channel;
  if (
    typeof title !== "string" ||
    typeof link !== "string" ||
    typeof description !== "string"
  ) {
    throw new Error("RSS channel is missing required metadata");
  }

  // Le parseur rend un objet seul quand il n'y a qu'un item, et un tableau
  // au-dela : il faut normaliser les deux cas.
  const rawItems = Array.isArray(channel.item)
    ? channel.item
    : channel.item
      ? [channel.item]
      : [];

  const items: RSSItem[] = [];
  for (const rawItem of rawItems) {
    // Un item incomplet est ignore plutot que de faire echouer tout le flux :
    // un seul article malforme ne doit pas priver des autres.
    if (
      typeof rawItem?.title !== "string" ||
      typeof rawItem.link !== "string" ||
      typeof rawItem.description !== "string" ||
      typeof rawItem.pubDate !== "string"
    ) {
      continue;
    }
    items.push({
      title: rawItem.title,
      link: rawItem.link,
      description: rawItem.description,
      pubDate: rawItem.pubDate,
    });
  }

  return {
    channel: {
      title: title,
      link: link,
      description: description,
      item: items,
    },
  };
}
