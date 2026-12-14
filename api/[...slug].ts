import app from "../packages/server/index.js";

// One function serves every /api/* path. Express keeps its own routes, so
// /api/chat, /api/health and /api/models work as they do locally.
export default app;
