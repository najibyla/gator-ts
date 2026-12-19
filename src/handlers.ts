import { setUser } from "./config.js";

export function handlerLogin(cmdName: string, ...args: string[]): void {
  if (args.length === 0) {
    throw new Error(`usage: ${cmdName} <username>`);
  }

  const userName = args[0]!;
  setUser(userName);
  console.log(`User set to ${userName}`);
}
