import { readConfig } from "./config.js";
import { getUser } from "./lib/db/queries/users.js";
import type { User } from "./lib/db/schema.js";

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

// Un handler qui exige une session recoit l'utilisateur en argument : il n'a
// plus a le resoudre lui-meme.
export type UserCommandHandler = (
  cmdName: string,
  user: User,
  ...args: string[]
) => Promise<void>;

// Fonction d'ordre superieur : elle prend un handler qui veut un utilisateur et
// renvoie un handler ordinaire, enregistrable tel quel. Toute la resolution de
// session vit desormais a un seul endroit -- si elle doit changer, elle ne
// change qu'ici.
export function middlewareLoggedIn(
  handler: UserCommandHandler,
): CommandHandler {
  return async (cmdName: string, ...args: string[]): Promise<void> => {
    // La configuration donne un nom, la base dit s'il existe encore : un compte
    // supprime laisserait un nom perime dans le fichier.
    const currentUserName = readConfig().currentUserName;
    if (!currentUserName) {
      throw new Error("no user is logged in");
    }
    const user = await getUser(currentUserName);
    if (!user) {
      throw new Error(`user ${currentUserName} does not exist`);
    }

    await handler(cmdName, user, ...args);
  };
}
