// Un handler recoit le nom de la commande, puis ses arguments. Le nom est passe
// pour qu'un message d'erreur puisse le citer sans le coder en dur.
// Les parametres variadiques sont optionnels en TypeScript : une commande sans
// argument satisfait quand meme ce type.
export type CommandHandler = (cmdName: string, ...args: string[]) => void;

// Registre : un nom de commande vers son handler.
export type CommandsRegistry = Record<string, CommandHandler>;

export function registerCommand(
  registry: CommandsRegistry,
  cmdName: string,
  handler: CommandHandler,
): void {
  registry[cmdName] = handler;
}

export function runCommand(
  registry: CommandsRegistry,
  cmdName: string,
  ...args: string[]
): void {
  const handler = registry[cmdName];
  if (!handler) {
    throw new Error(`Unknown command: ${cmdName}`);
  }
  handler(cmdName, ...args);
}
