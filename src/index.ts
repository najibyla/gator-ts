import {
  type CommandsRegistry,
  registerCommand,
  runCommand,
} from "./commands.js";
import { handlerLogin } from "./handlers.js";

function main() {
  const registry: CommandsRegistry = {};
  registerCommand(registry, "login", handlerLogin);

  // process.argv commence par l'executable Node et le chemin du script : les
  // deux premieres entrees ne nous concernent pas.
  const args = process.argv.slice(2);
  if (args.length === 0) {
    console.error("usage: npm run start <command> [args...]");
    process.exit(1);
  }

  const [cmdName, ...cmdArgs] = args;
  try {
    runCommand(registry, cmdName!, ...cmdArgs);
  } catch (err) {
    console.error(err instanceof Error ? err.message : String(err));
    process.exit(1);
  }
}

main();
