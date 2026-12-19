import { eq } from "drizzle-orm";

import { db } from "../index.js";
import { users } from "../schema.js";

// Equivalent de INSERT INTO users (name) VALUES (?) RETURNING *.
// Le schema fournit les valeurs par defaut de l'id et des horodatages, et la
// contrainte d'unicite sur le nom fait rejeter un doublon.
export async function createUser(name: string) {
  // Drizzle renvoie toujours un tableau, meme pour une seule ligne.
  const [result] = await db.insert(users).values({ name: name }).returning();
  return result;
}

// Renvoie l'utilisateur, ou undefined si le nom n'existe pas.
export async function getUser(name: string) {
  const [result] = await db.select().from(users).where(eq(users.name, name));
  return result;
}

// Vide la table sans toucher au schema : la table reste en place.
export async function deleteUsers() {
  await db.delete(users);
}

// Tous les utilisateurs, pour la commande « users ».
export async function getUsers() {
  return db.select().from(users);
}
