import { spawn, type ChildProcess } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { createConnection } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";

const PORT = 10100;
let azurite: ChildProcess | undefined;
let dir = "";

function portOpen(): Promise<boolean> {
  return new Promise((resolve) => {
    const socket = createConnection({ port: PORT, host: "127.0.0.1" });
    socket.once("connect", () => (socket.destroy(), resolve(true)));
    socket.once("error", () => resolve(false));
  });
}

// Starts a throwaway Azurite (blob service only, data in a temp folder) for the whole test run.
export async function setup(): Promise<void> {
  if (await portOpen()) throw new Error(`Port ${PORT} is already in use`);
  dir = mkdtempSync(join(tmpdir(), "azurite-"));
  azurite = spawn(
    "node_modules/.bin/azurite-blob",
    ["--blobPort", String(PORT), "--location", dir, "--silent", "--skipApiVersionCheck"],
    { stdio: "inherit" },
  );
  for (let i = 0; i < 50; i++) {
    if (await portOpen()) return;
    await new Promise((r) => setTimeout(r, 200));
  }
  throw new Error("Azurite did not start in 10 seconds");
}

export async function teardown(): Promise<void> {
  if (azurite && azurite.exitCode === null) {
    // Wait for Azurite to flush and exit before deleting its folder.
    const exited = new Promise((resolve) => azurite!.once("exit", resolve));
    azurite.kill("SIGINT");
    await exited;
  }
  if (dir) rmSync(dir, { recursive: true, force: true });
}
