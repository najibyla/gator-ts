import { defineConfig } from "drizzle-kit";

import { readConfig } from "./src/config.js";

// La chaine de connexion vient de ~/.gatorconfig.json, hors du depot : aucun
// identifiant n'entre dans l'historique Git.
export default defineConfig({
  schema: "src/lib/db/schema.ts",
  out: "src/lib/db/migrations",
  dialect: "postgresql",
  dbCredentials: {
    url: readConfig().dbUrl,
  },
});
