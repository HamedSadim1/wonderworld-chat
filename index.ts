import concurrently from "concurrently";

// Start both apps with one command. The server starts in the repository root,
// because the watcher only watches the folder it starts in, and the server
// imports `packages/shared` from outside its own package folder.
const { result } = concurrently(
  [
    {
      name: "server",
      command: "bun --watch packages/server/index.ts",
      prefixColor: "green",
      cwd: ".",
    },
    {
      name: "client",
      command: "bun run dev",
      prefixColor: "blue",
      cwd: "packages/client",
    },
  ],
  // One crash stops both apps, so a second dev server on the same port cannot
  // stay behind.
  { killOthersOn: ["failure"] }
);

// Without this wait, a crash printed the whole process object to the terminal.
try {
  await result;
} catch {
  process.exitCode = 1;
}
