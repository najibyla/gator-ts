import { readConfig, setUser } from "../config.js";
import {
  createUser,
  deleteUsers,
  getUser,
  getUsers,
} from "../lib/db/queries/users.js";

export async function handlerLogin(
  cmdName: string,
  ...args: string[]
): Promise<void> {
  if (args.length === 0) {
    throw new Error(`usage: ${cmdName} <username>`);
  }

  const userName = args[0]!;
  // On ne se connecte pas a un compte qui n'existe pas : la verification
  // precede la modification de la configuration.
  const user = await getUser(userName);
  if (!user) {
    throw new Error(`user ${userName} does not exist`);
  }

  setUser(userName);
  console.log(`User set to ${userName}`);
}

export async function handlerRegister(
  cmdName: string,
  ...args: string[]
): Promise<void> {
  if (args.length === 0) {
    throw new Error(`usage: ${cmdName} <username>`);
  }

  const userName = args[0]!;
  // L'erreur d'unicite remonte volontairement jusqu'a main, qui sortira en
  // code 1 : un pseudo deja pris doit faire echouer la commande.
  const user = await createUser(userName);

  setUser(user.name);
  console.log(`User ${user.name} created`);
}

// Remet la base a blanc. Tres pratique en developpement, potentiellement
// desastreux en production -- le cours le dit lui-meme.
export async function handlerReset(): Promise<void> {
  await deleteUsers();
  console.log("Database reset successfully");
}

// Liste les utilisateurs et marque celui qui est connecte.
export async function handlerUsers(): Promise<void> {
  const allUsers = await getUsers();
  const currentUserName = readConfig().currentUserName;

  for (const user of allUsers) {
    const suffix = user.name === currentUserName ? " (current)" : "";
    console.log(`* ${user.name}${suffix}`);
  }
}
