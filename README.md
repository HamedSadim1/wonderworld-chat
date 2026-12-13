# WonderWorld Chat (Full Stack)

![Screenshot](public/screenshot.png)

WonderWorld Chat is an AI-powered assistant for WonderWorld Park visitors. It pairs a polished Vite + React frontend with an Express + Bun backend that streams answers from a local [Ollama](https://ollama.com) LLM. The UI features glassmorphism panels, markdown message rendering, typing audio feedback, and persistent conversation memory.

## Table of contents

1. [Project overview](#project-overview)
2. [Repository layout](#repository-layout)
3. [Root workspace](#root-workspace)
4. [Client app (`packages/client`)](#client-app-packagesclient)
5. [Server app (`packages/server`)](#server-app-packagesserver)
6. [Environment variables](#environment-variables)
7. [Development workflow](#development-workflow)
8. [Production notes](#production-notes)
9. [Dependency maintenance](#dependency-maintenance)
10. [Troubleshooting](#troubleshooting)

## Project overview

- **Goal**: Give WonderWorld Park visitors a friendly, AI-driven chat experience powered by curated prompts (`packages/server/prompts`) and a local LLM via Ollama.
- **Stack**: Bun runtime, Express, Vite, React, TypeScript, Tailwind CSS v4, `react-hook-form`, `react-markdown`, and Lucide icons.
- **Highlights**: Streaming responses, neon gradients, glass panels, responsive navbar/footer, markdown answers, typing audio feedback, and conversation memory keyed by `conversationId`.

## Repository layout

```text
├── index.ts               # Concurrently launches client + server in dev
├── package.json           # Workspace root scripts + dev tooling
├── tsconfig.json          # Root TS config (extends to packages)
├── packages/
│   ├── client/            # Vite React front-end (UI, assets, styling)
│   └── server/            # Bun Express backend + Ollama integration
├── .husky/                # Git hooks (prepare via `bun prepare`)
├── .lintstagedrc          # Lint-staged config
└── README.md              # This document
```

## Root workspace

- **Scripts** (`package.json`)
  - `bun run dev`: runs `index.ts`, which uses `concurrently` to start client + server dev servers.
  - `bun run format`: formats the repo with Prettier.
  - `bun run typecheck`: type-checks the client (`tsc -b`) and the server (`tsc --noEmit`).
  - `bun run prepare`: installs Husky hooks.
- **Shared config**: `.prettierrc`, `.lintstagedrc`, TypeScript config, and Bun lockfile.

## Client app (`packages/client`)

- **Framework**: React + Vite + TypeScript with Tailwind via `@tailwindcss/vite`.
- **Entry points**:
  - `src/main.tsx`: mounts `<App />` with the theme styles.
  - `src/App.tsx`: wraps the entire experience (glow background, navbar, ChatBot, footer).
- **Key UI components** (`src/components/Chat`):
  - `ChatBot.tsx`: handles state, audio cues, API calls, and layout.
  - `ChatMessages.tsx`: renders markdown responses and user/assistant bubbles.
  - `ChatInput.tsx`: glass textarea with enter-submit and gradient send button.
  - `TypingIndicator.tsx`: animated dots in a glass badge.
- **Styling**: `src/index.css` defines theme tokens, gradients, `.glass-panel`, custom scrollbar, etc.
- **Config**:
  - `vite.config.ts`: sets alias `@ → src`, adds Tailwind plugin, and proxies `/api` → `http://localhost:3000` for dev.
  - `.env.example`: exposes `VITE_API_BASE_URL` for builds that need an absolute API URL.
- **Scripts** (`package.json`)
  - `bun run dev`: Vite dev server (default port 5173).
  - `bun run build`: production build (outputs to `dist/`).
  - `bun run typecheck`: type-checks the app (`tsc -b`).
  - `bun run lint`: runs ESLint.
  - `bun run check`: runs `typecheck` and `lint` together.
  - `bun run preview`: preview the built app.

## Server app (`packages/server`)

- **Runtime**: Bun with Express 5, Zod validation, and native `fetch` (Bun).
- **Flow**:
  1. `index.ts` loads env vars, boots Express, and mounts `routes.ts`.
  2. `routes.ts` exposes `/api/chat` which delegates to `chatController`.
  3. `chat.controller.ts` validates input (prompt + UUID conversationId) using Zod, then calls `chatService`.
  4. `chat.service.ts` loads WonderWorld prompt templates, tracks conversation history via `conversationRepository`, and calls Ollama (`/api/chat`).
  5. Responses are stored back into the repository so future turns share context.
- **Prompts** (`prompts/`):
  - `chatbox.txt`: main system instructions with `{{parkInfo}}` placeholder.
  - `WonderWord.md`: data inserted into the prompt (park info, attractions, etc.).
- **State store** (`repositories/conversation.repository.ts`): in-memory map of conversation history. Swap for Redis/Postgres in production.
- **Scripts** (`package.json`)
  - `bun run dev`: watch mode (`bun --watch run index.ts`).
  - `bun run start`: runs the server once (`bun run index.ts`).
- **Dependencies**: Express 5, Zod 4, dotenv 18, `express-rate-limit`, `lru-cache`, `pino` + `pino-pretty` for logging. OpenAI SDK removed; Ollama used directly.

## Environment variables

### Server (`packages/server/.env`)

```dotenv
PORT="3000"
NODE_ENV="development"

OLLAMA_BASE_URL="http://127.0.0.1:11434"
OLLAMA_MODEL="llama3.1"
OLLAMA_TEMPERATURE="0.2"
OLLAMA_MAX_TOKENS="256"
OLLAMA_TIMEOUT_MS="120000"

MAX_HISTORY_MESSAGES="10"
MAX_STORED_MESSAGES="50"
MAX_CONVERSATIONS="1000"
CACHE_TTL_MS="3600000"
MAX_CACHE_ENTRIES="1000"

RATE_LIMIT_WINDOW_MS="60000"
RATE_LIMIT_MAX="20"

LOG_LEVEL="info"
LOG_PRETTY="false"
```

All values are optional; `packages/server/config.ts` validates them with Zod and applies the defaults shown above. The default model is `tinyllama`, so set `OLLAMA_MODEL` when you use a different model. Set `LOG_PRETTY="true"` for readable logs in development.

### Client (`packages/client/.env`)

```dotenv
VITE_API_BASE_URL="http://localhost:3000/api"
```

Optional—defaults to `/api` so the Vite proxy handles dev requests. Set an absolute URL when deploying the client separately from the API.

## Development workflow

1. Install deps: `bun install` (root).
2. Ensure Ollama daemon is running: `ollama serve` and `ollama pull llama3.1` (or another model, set with `OLLAMA_MODEL` in `.env`).
3. Start both apps: `bun run dev` (runs `index.ts` → `concurrently`).
   - Server listens on `http://localhost:3000` and exposes `/api/chat`.
   - Client runs on `http://localhost:5173` and proxies `/api` calls to the server.
4. Open `http://localhost:5173`, type a prompt, and watch the conversation update with glass effects + audio cues.

Run apps separately if needed:

```bash
cd packages/server && bun run dev
cd packages/client && bun run dev
```

## Production notes

1. Build client assets: `cd packages/client && bun run build` → `dist/`.
2. Serve the static files (via CDN, reverse proxy, or from the server).
3. Deploy the Bun server (or transpile to Node) with `.env` pointing to a reachable Ollama endpoint.
4. Consider persisting conversations in a real datastore (Redis/Postgres) instead of in-memory maps for multi-instance deployments.

## Dependency maintenance

All packages were updated in December 2026.

- `bun update`: updates every package, including sub-dependencies, to the newest version inside the ranges in `package.json`.
- `bun audit`: checks the lockfile for known vulnerabilities. The current lockfile reports no vulnerabilities.
- `bunx npm-check-updates -u --workspaces`: raises the ranges in the `package.json` files to the latest published versions.
- **TypeScript** stays on 5.9.3 and **ESLint** on 9.39.5. TypeScript 7 is a major rewrite, and ESLint 10 does not work with `eslint-plugin-react` 7 yet (`react/display-name` crashes).
- Do not run `bun audit fix --latest` without checking: it crosses major versions.

## Troubleshooting

- **React Markdown error**: Versions ≥9 disallow `className` on `<ReactMarkdown>`. Wrap it in a styled container instead (already in code).
- **No response from chat**: Check server logs and ensure Ollama is reachable. Use `curl` to POST to `/api/chat` with prompt + UUID.
- **Ollama failures**: Confirm the model exists (`ollama list`) and matches `OLLAMA_MODEL`.
- **Proxy issues**: If deploying client separately, set `VITE_API_BASE_URL` to the full server URL or configure your proxy accordingly.

---

Created by **Hamed Sadim** — [Portfolio](https://hamedsadim-portfolio.vercel.app)
