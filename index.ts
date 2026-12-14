import concurrently from "concurrently";

// Run both the server and client concurrently using the concurrently package
concurrently([
  {
    // Start from the repository root: the watcher only watches the folder it
    // starts in, and the server imports `packages/shared` from outside its own
    // package folder. A change there must restart the server too.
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
]);
