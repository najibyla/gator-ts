// Un handler recoit le nom de la commande, puis ses arguments. Le nom est passe
// pour qu'un message d'erreur puisse le citer sans le coder en dur.
// Les parametres variadiques sont optionnels en TypeScript : une commande sans
// argument satisfait quand meme ce type.
// Le retour est une promesse depuis que les commandes interrogent la base.
export type CommandHandler = (
  cmdName: string,
  ...args: string[]
) => Promise<void>;

// Registre : un nom de commande vers son handler.
export type CommandsRegistry = Record<string, CommandHandler>;

export function registerCommand(
  registry: CommandsRegistry,
  cmdName: string,
  handler: CommandHandler,
): void {
  registry[cmdName] = handler;
}

export async function runCommand(
  registry: CommandsRegistry,
  cmdName: string,
  ...args: string[]
): Promise<void> {
  const handler = registry[cmdName];
  if (!handler) {
    throw new Error(`Unknown command: ${cmdName}`);
  }
  // L'await est indispensable : sans lui, une promesse rejetee ne remonterait
  // pas au try/catch de l'appelant.
  await handler(cmdName, ...args);
}
