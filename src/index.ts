import {
  type CommandsRegistry,
  registerCommand,
  runCommand,
} from "./commands.js";
import { handlerAgg } from "./commands/agg.js";
import { handlerAddFeed, handlerFeeds } from "./commands/feeds.js";
import {
  handlerLogin,
  handlerRegister,
  handlerReset,
  handlerUsers,
} from "./commands/users.js";

async function main() {
  const registry: CommandsRegistry = {};
  registerCommand(registry, "login", handlerLogin);
  registerCommand(registry, "register", handlerRegister);
  registerCommand(registry, "reset", handlerReset);
  registerCommand(registry, "users", handlerUsers);
  registerCommand(registry, "agg", handlerAgg);
  registerCommand(registry, "addfeed", handlerAddFeed);
  registerCommand(registry, "feeds", handlerFeeds);

  // process.argv commence par l'executable Node et le chemin du script : les
  // deux premieres entrees ne nous concernent pas.
  const args = process.argv.slice(2);
  if (args.length === 0) {
    console.error("usage: npm run start <command> [args...]");
    process.exit(1);
  }

  const [cmdName, ...cmdArgs] = args;
  try {
    await runCommand(registry, cmdName!, ...cmdArgs);
  } catch (err) {
    console.error(err instanceof Error ? err.message : String(err));
    process.exit(1);
  }

  // Le client Postgres garde ses connexions ouvertes : sans sortie explicite,
  // le CLI resterait en attente apres avoir fini son travail.
  process.exit(0);
}

main();
