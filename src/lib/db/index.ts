import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";

import { readConfig } from "../../config.js";
import * as schema from "./schema.js";

// Une seule connexion et un seul objet db pour tout le projet. La chaine vient
// de ~/.gatorconfig.json, donc d'un fichier hors du depot.
const config = readConfig();
const conn = postgres(config.dbUrl);
export const db = drizzle(conn, { schema });
