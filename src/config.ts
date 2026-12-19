import fs from "fs";
import os from "os";
import path from "path";

// Le fichier JSON utilise snake_case ; le type reste en camelCase, convention
// TypeScript. La conversion se fait a la lecture et a l'ecriture.
export type Config = {
  dbUrl: string;
  currentUserName?: string;
};

const CONFIG_FILE_NAME = ".gatorconfig.json";

// setUser enregistre l'utilisateur courant dans le fichier de configuration.
export function setUser(userName: string): void {
  const config = readConfig();
  config.currentUserName = userName;
  writeConfig(config);
}

// readConfig lit ~/.gatorconfig.json et le valide.
export function readConfig(): Config {
  const raw = fs.readFileSync(getConfigFilePath(), { encoding: "utf-8" });
  // JSON.parse renvoie any : rien ne garantit la forme du fichier, d'ou la
  // validation explicite.
  return validateConfig(JSON.parse(raw));
}

function getConfigFilePath(): string {
  return path.join(os.homedir(), CONFIG_FILE_NAME);
}

function writeConfig(cfg: Config): void {
  // Retour en snake_case pour le fichier. current_user_name est omis tant qu'il
  // n'est pas defini, plutot qu'ecrit a null.
  const rawConfig: Record<string, string> = { db_url: cfg.dbUrl };
  if (cfg.currentUserName !== undefined) {
    rawConfig.current_user_name = cfg.currentUserName;
  }
  fs.writeFileSync(getConfigFilePath(), JSON.stringify(rawConfig, null, 2), {
    encoding: "utf-8",
  });
}

function validateConfig(rawConfig: any): Config {
  if (typeof rawConfig?.db_url !== "string") {
    throw new Error("config: db_url is required and must be a string");
  }
  if (
    rawConfig.current_user_name !== undefined &&
    typeof rawConfig.current_user_name !== "string"
  ) {
    throw new Error("config: current_user_name must be a string");
  }
  return {
    dbUrl: rawConfig.db_url,
    currentUserName: rawConfig.current_user_name,
  };
}
