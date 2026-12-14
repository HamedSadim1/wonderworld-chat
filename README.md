# Stad Antwerpen Chat (Full Stack)

![Screenshot](public/screenshot.png)

A demo assistant for City of Antwerp services. It streams answers from a local [Ollama](https://ollama.com) model through an Express + Bun backend, and answers only from a data file with public information from [antwerpen.be](https://www.antwerpen.be).

This is not an official City of Antwerp channel. The official A logo and the city typefaces are protected and are not used here; the interface is a typographic civic design in red and white.

## Table of contents

1. [Project overview](#project-overview)
2. [Repository layout](#repository-layout)
3. [Root workspace](#root-workspace)
4. [Client app (`packages/client`)](#client-app-packagesclient)
5. [Server app (`packages/server`)](#server-app-packageserver)
6. [Data and legal notes](#data-and-legal-notes)
7. [Environment variables](#environment-variables)
8. [Development workflow](#development-workflow)
9. [Code quality](#code-quality)
10. [Production notes](#production-notes)
11. [Dependency maintenance](#dependency-maintenance)
12. [Troubleshooting](#troubleshooting)

## Project overview

- **Goal**: give residents and visitors short, correct answers about documents, city counters, waste, reports and contact, with a link to the official page.
- **Stack**: Bun runtime, Express, Vite, React, TypeScript, Tailwind CSS v4, `react-hook-form`, `react-markdown`, Lucide icons and Fontsource.
- **Highlights**: a landing page with the city facts and example questions, answers that stream word by word, a red civic banner, a rail with the ten districts, their postal codes, and the eleven city counters with address and opening hours, markdown answers, typing audio feedback, conversation memory keyed by `conversationId`, a section that walks through the server and the model in seven steps, a stop button, a visible "AI-antwoord" label, a source line under each answer, and a jump back to the newest text when the reader scrolls up.
- **Parking**: the data file holds the parking rules of antwerpen.be: the four street zones with days, hours, limit and tariff, the residents' permit, the visitor pass, the nine P+R sites and the links to the full overview.
- **Nearest counter**: when a visitor asks for the closest city counter, the app first asks if it may use the location. The browser then picks the nearest counter and shows the distance. The location stays in the browser and never goes to the server or the model.
- **Time slots**: a question about an appointment opens a panel with the counter, the next open days and the moments of the day. A free moment can be picked, and the panel then says the time is free and links to the booking page. The free and taken marks are an example from the opening hours, because the city publishes no free slots.
- **Routes**: `#/` is the landing page, `#/gesprek` is the chat. A link can open the chat with a question ready, for example `#/gesprek?q=Wat kost een Kids-ID%3F`. The app has no router, so it works on any static host.
- **Assistant name**: Stadsassistent.

## Repository layout

```text
├── index.ts               # Concurrently launches client + server in dev
├── package.json           # Workspace root scripts + dev tooling
├── design-plans/          # Design research and the Antwerp redesign plan
├── plans/                 # React audit and the implementation plans
├── public/                # Root assets, including the README screenshot
├── packages/
│   ├── client/            # Vite React front-end (UI, assets, styling)
│   ├── server/            # Bun Express backend + Ollama integration
│   └── shared/            # Values both packages import (limits, routes, questions)
├── .husky/                # Git hooks (prepare via `bun prepare`)
└── .lintstagedrc          # Lint-staged config
```

## Root workspace

- **Scripts** (`package.json`)
  - `bun run dev`: runs `index.ts`, which uses `concurrently` to start client + server dev servers. The server watcher starts in the repo root, so a change in `packages/shared` restarts it too.
  - `bun run format`: formats the repo with Prettier.
  - `bun run typecheck`: type-checks the client (`tsc -b`) and the server (`tsc --noEmit`).
  - `bun run prepare`: installs Husky hooks.
- **Shared config**: `.prettierrc`, `.lintstagedrc`, TypeScript config and the Bun lockfile.

## Client app (`packages/client`)

- **Framework**: React + Vite + TypeScript with Tailwind via `@tailwindcss/vite`.
- **Entry points**:
  - `src/main.tsx`: imports the Commissioner font from Fontsource, then the stylesheet, and mounts `<App />`.
  - `src/App.tsx`: red banner with the wordmark, phone and site link, the district rail, the chat, and the footer with the demo notice.
- **Landing page** (`src/components/landing`): `LandingPage.tsx` only composes the sections. Each section has its own file in `sections/`, and `parts.tsx` holds the shared `Section`, `SectionHead` and `IconTile`. `sections/Architecture.tsx` shows how one question travels through the browser, the server and the model: seven steps as tabs, and a click or the arrow keys move through them.
- **Key UI components** (`src/components/chat`):
  - `ChatBot.tsx`: the panel layout and the empty state. The work is in three hooks: `hooks/use-chat-stream.ts` (messages, streamed answers, retry), `hooks/use-connection-status.ts` (health poll) and `hooks/use-models.ts` (model list). `hooks/use-scroll-follow.ts` keeps the transcript at the bottom, stops following once the reader scrolls up, and then offers "Naar beneden". The answer grows in the panel while the model writes it.
  - `ChatMessages.tsx`: markdown answers and the visitor's own message. Each message is a memoized row, so a streamed answer only re-renders the row that changes. Every answer carries the "AI-antwoord" label, and a source line with a clickable name when the text links to antwerpen.be. The growing answer is a polite live region for screen readers.
  - `ChatInput.tsx`: bordered composer with enter-submit, a "Model" menu and a send button that turns into a stop button while an answer streams. The focus ring is neutral, not red. The textarea has a hidden label for screen readers. The character count only appears near the 1.000 limit.
  - `ModelSelector.tsx`: a listbox with focus on the options, so the keyboard and screen readers can pick a model.
  - `TypingIndicator.tsx`: red signal marks while the assistant works.
  - `LocationRequest.tsx`: the question before the browser asks for a position, with "Gebruik mijn locatie" and "Nee, vraag naar mijn district".
  - `ChatHeader.tsx`, `ConnectionStatusBadge.tsx`, `ErrorBanner.tsx`, `SuggestedPrompts.tsx`.
- **Styling**: `src/index.css` defines the tokens (red `#C41230`, deep red, paper, ink, orange signal, green status), the `.prose-guide` markdown styling and the thin scrollbar. One font family, no dark theme.
- **Motion**: one ease-out curve, `cubic-bezier(0.23, 1, 0.32, 1)`, at 150ms for small surfaces such as the model menu. The landing fades each section in once (320ms) through `components/landing/Reveal.tsx`, and the hero staggers in five steps. Keyboard highlights and focus rings do not animate. Everything has a static fallback under `prefers-reduced-motion`. The audit is in `animation-plans/`.
- **Helpers**: every small function lives in `src/lib/utils/` and is imported from `@/lib/utils`, which re-exports all modules:
  - `errors.ts`: `getFriendlyErrorMessage` and `translateAuthError`.
  - `intents.ts`: `isNearestLoketQuestion` and `isAppointmentQuestion`, the two questions that open a panel.
  - `storage.ts`: `readConversationId`, `saveConversationId` and `loadConversationId`.
  - `auth.ts`: the `NeonUser` type and `readNeonUser`.
  - `source.ts`: `findAnswerSource`, the first antwerpen.be page in an answer, used for the source line.
  - `format.ts`, `route.ts`, `motion.ts`, `theme.ts`, `focus.ts` and `class-names.ts`: the rest.
    `src/lib/geo.ts` holds the distance between two points and the nearest counters, using the coordinates in the shared counter list. `src/lib/slots.ts` turns the opening hours into slots per day.
- **Time slots**: `hooks/use-chat-stream.ts` spots a question about an appointment and shows `SlotPicker.tsx`. The visitor picks a counter and a day; the free times come from `slots.ts`. The note under the grid says the marks are an example and that the real free hours are on antwerpen.be.
- **Nearest counter**: `hooks/use-chat-stream.ts` spots a question with "loket" and a word such as "dichtst", "dichtbij" or "buurt". It holds the question, shows `LocationRequest.tsx`, and asks the browser for a position only after a yes. The answer names the closest counter, the distance in a straight line and the second closest one, because a straight line can cross the river. A no, a block or a browser without location support sends the question to the server, and the assistant asks for a district. This answer is computed in the browser and is not stored in the conversation.
- **Config**:
  - `vite.config.ts`: aliases `@ → src` and `@shared → ../shared/index.ts`, Tailwind plugin, `/api` proxy to `http://localhost:3000`.
  - `.env.example`: `VITE_API_BASE_URL` holds the origin of a separate API, without `/api`.
- **Scripts** (`package.json`)
  - `bun run dev`, `build`, `typecheck`, `lint`, `check`, `preview`.

## Server app (`packages/server`)

- **Runtime**: Bun with Express 5, Zod validation and native `fetch`.
- **Flow**:
  1. `index.ts` loads env vars, boots Express and mounts `routes.ts`.
  2. `routes.ts` exposes `/api/health`, `/api/models` and `/api/chat`.
  3. `chat.controller.ts` validates the prompt and a UUID `conversationId`.
  4. `chat.service.ts` loads the instructions, picks the sections the question needs, adds the date and calls Ollama.
  5. Answers are stored in the in-memory repository for the next turn.
- **Streaming**: the server asks Ollama for a stream and forwards every piece over server-sent events, so the client can show the answer while it is written. When the visitor closes the page or asks a new question, the server stops the Ollama request; without that, an abandoned answer keeps the model busy and the next question waits.
- **Small context**: `lib/context.ts` sends only the parts of the data file that the question needs, at most three sections plus the opening hours. A small model loses the right line in a long prompt, so less text gives better answers and faster replies. When no section matches, the server sends the whole file.
- **Computed hours**: `lib/openings.ts` builds the hours from the shared counter list, then writes one line per counter and the state of every counter for today, tomorrow and the day after. The model gets the date and the open counters together, so it does not have to work out which weekday a date is.
- **Data blocks**: `lib/city-data.ts` fills the placeholders in the data file with the contact list, the district table, the counter table, the price table and the hours. The counters, the prices and the contact details live in `packages/shared/index.ts`; the markdown keeps the text around them.
- **Server helpers**: `lib/env.ts` reads numbers from the environment, `lib/text.ts` folds text and splits a replayed answer, `lib/dates.ts` formats dates in Brussels, and `lib/schemas.ts` holds the validation both routes use.
- **Prompts** (`prompts/`):
  - `chatbox.ts`: the assistant role and rules, with a `{{cityInfo}}` placeholder. The rules keep days, hours and prices literal, so "ma - za" never becomes "ma - zo".
  - `StadAntwerpen.md`: the city data the assistant may use, with placeholders for the facts that come from `packages/shared`. Change a counter, a price or a phone number there, not in the markdown.
- **Model choice**: `GET /api/models` lists the models that Ollama has installed. The server asks Ollama for that list, picks the requested model when it exists, and otherwise falls back to the configured model or the first installed one. A stale model name in the client can no longer block an answer. The client fills its model menu from the same endpoint.
- **Opening hours**: the data file and the rail have the weekly hours of nine counters. The server turns them into a short line per counter plus the open counters for today, tomorrow and the day after, and puts that at the end of the prompt. A closed day is called closed. Berchem and Borsbeek publish no hours on antwerpen.be; for those two the assistant says that it does not have the hours.
- **Default model**: `gemma3:4b`. On a CPU it answers in seconds; `gemma3:12b` gives slightly richer answers but can pass the 5-minute timeout on a long question. The model menu lets the user switch. Answers are capped at 900 tokens, enough for a list of all counters.
- **Speed**: the server keeps the model loaded for 30 minutes (`keep_alive`). The first question after a long pause can still take a few minutes on a laptop, because Ollama has to load the model.
- **State store** (`repositories/conversation.repository.ts`): Neon Postgres when `DATABASE_URL` is set, otherwise memory. The first call creates the `conversations` and `messages` tables.
- **Neon services**: `db/client.ts` holds the `pg` pool. `services/storage.service.ts` writes transcripts to the branch bucket. `services/realtime.service.ts` seals a live query. `services/neon-function.service.ts` calls the deployed `hello` function. `middleware/auth.ts` checks a Neon Auth session token against the branch JWKS. `services/model.service.ts` speaks the OpenAI shape, so `LLM_PROVIDER="neon"` points it at the AI Gateway.

## Data and legal notes

- All city facts come from antwerpen.be pages read in December 2026. The assistant is told to answer only from that file and to say when it does not know.
- Opening hours differ per counter and change over time, so the rail links to the official overview. The hours were read from antwerpen.be in December 2026. Check them before you rely on them.
- The official A logo is a registered EU trademark. The city typefaces (Antwerpen, Sun Antwerpen) are copyright protected. This demo uses neither: it has a typographic wordmark and the open font Commissioner.
- The footer and the chat note say that this is a demo, not an official channel.

## Environment variables

### Server (`packages/server/.env`)

```dotenv
PORT="3000"
NODE_ENV="development"

OLLAMA_BASE_URL="http://127.0.0.1:11434"
OLLAMA_MODEL="gemma3:4b"
OLLAMA_TEMPERATURE="0.1"
OLLAMA_MAX_TOKENS="900"
OLLAMA_TIMEOUT_MS="300000"

# A hosted OpenAI-compatible API instead of Ollama. Needed on Vercel.
# "neon" sends the prompts to the Neon AI Gateway instead.
LLM_PROVIDER="ollama"
LLM_BASE_URL="https://text.pollinations.ai/openai"
LLM_MODEL="openai-fast"
LLM_API_KEY=""
CLIENT_ORIGIN=""

# Neon services. `neon deploy` writes these values into .env.
DATABASE_URL="postgresql://..."
DATABASE_URL_UNPOOLED="postgresql://..."
NEON_AUTH_BASE_URL=""
NEON_AUTH_JWKS_URL=""
NEON_AI_GATEWAY_BASE_URL=""
NEON_AI_GATEWAY_TOKEN=""
NEON_BRANCH_ID=""
NEON_FUNCTION_HOST_SUFFIX=""
NEON_REALTIME_URL=""
NEON_REALTIME_SECRET=""
AWS_ACCESS_KEY_ID=""
AWS_SECRET_ACCESS_KEY=""
AWS_ENDPOINT_URL_S3=""
AWS_REGION=""
NEON_STORAGE_BUCKET="uploads"

MAX_HISTORY_MESSAGES="10"
MAX_STORED_MESSAGES="50"
MAX_CONVERSATIONS="1000"
CACHE_TTL_MS="3600000"
MAX_CACHE_ENTRIES="1000"

RATE_LIMIT_WINDOW_MS="60000"
# Chat and export: one model call or bucket write per request.
RATE_LIMIT_MAX="20"
# Every API route together, including health and history.
RATE_LIMIT_API_MAX="120"

LOG_LEVEL="info"
LOG_PRETTY="false"
```

All values are optional; `packages/server/config.ts` loads `.env`, validates the values with Zod and applies the defaults shown above. Set `LLM_PROVIDER="openai"` to use `LLM_BASE_URL` and `LLM_MODEL` instead of Ollama. Any OpenAI-compatible API works; Groq with `https://api.groq.com/openai/v1/chat/completions` and the model `openai/gpt-oss-120b` answered in about half a second per first token in the test. `LLM_API_KEY` is optional; `CLIENT_ORIGIN` allows a client on another domain to call the API, and holds one origin or several separated by commas. Set `OLLAMA_MODEL` to the model you want as the default. When that model is not installed, the server falls back to another installed model. Set `LOG_PRETTY="true"` for readable logs in development.

### Client (`packages/client/.env`)

```dotenv
VITE_API_BASE_URL="http://localhost:3000"

# Branch Auth URL, the same value as NEON_AUTH_BASE_URL on the server.
VITE_NEON_AUTH_URL=""
```

Optional. It defaults to `/api`, so the Vite proxy handles dev requests. Set an absolute URL when you deploy the client separately from the API.

## Development workflow

1. Install deps: `bun install` (root).
2. Start Ollama and pull a model: `ollama serve` and `ollama pull gemma3:4b`.
3. Start both apps: `bun run dev`.
   - Server: `http://localhost:3000`, with `/api/health` and `/api/chat`.
   - Client: `http://localhost:5173`, proxy to `/api`.
4. Open `http://localhost:5173` for the landing page, then choose "Stel je vraag" or a question. The chat is also at `http://localhost:5173/#/gesprek`.

Run the apps separately if needed:

```bash
cd packages/server && bun run dev
cd packages/client && bun run dev
```

## Code quality

- **Checks**: `cd packages/client && bun run check` runs the type check and ESLint. `bun run build` builds the client. At the root, `bun run typecheck` covers both packages.
- **React audit**: `plans/` holds the audit and four plans, all done. `plans/README.md` lists every finding, the ones that were rejected with a reason, and what was verified.
- **Scanner**: `npx react-doctor@latest` could not analyze this checkout. It reports `analyzedFileCount: 0` because `oxlint` misses its native binding in the npx cache. Do not read its score as a result. Run it again on a machine where `oxlint` loads.
- **What the client now does**: one memoized row per message (a streamed answer no longer re-parses the whole conversation), one `Intl` formatter, a real listbox for the model picker, a label on the question box, and a retry that keeps a single question in the transcript.
- **Single source of truth**: `packages/shared/index.ts` holds the prompt limits, the default model, the API routes, the question list, the contact details, the eleven counters with their hours, the districts, the prices and the locale. The client imports it through the `@shared` alias; the server imports it with `../shared/index.js`, and `lib/city-data.ts` puts the facts into the prompt. One change reaches the page, the API and the model.
- **Known open items**: the chat request has no client-side timeout, the health check keeps running while the chat is hidden, and `ChatFormData.model` is unused. The plans and the table in `plans/README.md` describe each one.

## Production notes

Live demo: <https://stad-antwerpen.vercel.app> (Vercel project `stad-antwerpen`, built from this repository).

One Vercel project serves both parts:

1. `packages/client` builds to `packages/client/dist` and is served as the static site.
2. `api/[...slug].ts` sends every `/api/*` path to the Express app in `packages/server`.
3. `vercel.json` sets the build command, the output directory, `maxDuration: 300` and includes `packages/server/prompts/**` in the function.

Ollama cannot run on Vercel. The function uses the Node runtime and `LLM_PROVIDER="openai"` points to a hosted OpenAI-compatible API: Pollinations Classic with the model `openai-fast`, no key. The free tier allows one text request per 45 seconds per IP and 100 a day, so the demo answers take turns. Set `LLM_API_KEY` and `LLM_BASE_URL` to move to another provider; the local build was tested with Groq and `openai/gpt-oss-120b`.

The answer cache lives in the memory of one function instance. The conversation store uses Neon Postgres as soon as `DATABASE_URL` is in the environment, so history survives a cold start. Logs go to stdout on Vercel; the file transport is off there.

### Neon

The project is linked to the Neon project `stad-antwerpen` (branch `production`) through `neon.ts` and `.neon`. `neon deploy` applies the file and pulls the service values into `.env`. Run `npm install -g neon@latest` and `neon login` once.

- `GET /api/health` reports `model` (`reachable` or `unreachable`), `provider` and `database` (`postgres` or `memory`).
- `GET /api/session` returns the user id of a Neon Auth token in the `Authorization: Bearer` header.
- `GET /api/history?id=<conversationId>` returns the stored transcript, so a reload shows the conversation again.
- `GET /api/export?id=<conversationId>` writes the transcript to the `uploads` bucket and returns a signed link. The link carries `Content-Disposition: attachment`, so the browser saves `gesprek-<id>.json` instead of showing raw JSON.
- `POST /api/live?id=<conversationId>` returns a sealed live query and the Realtime URL.
- `GET /api/function` calls the `hello` Neon Function.
- Every route is one path segment after `/api`, because the hosting function only receives one. The conversation id travels in `?id=`.

The chat header uses those routes: **Download** writes the transcript to the bucket and opens the signed link, **Inloggen** opens a modal dialog that signs in with Neon Auth and sends the JWT with each question, and the green **Live** mark appears once Neon Realtime follows the stored transcript. **Nieuw** starts a conversation with a fresh id. The conversation id is kept in `localStorage`, so a second tab on the same browser follows the same conversation, and a reload reads the transcript back through `/api/history`.

The AI Gateway answers on the free plan with `403 paid_plan_required`, so `LLM_PROVIDER="neon"` needs a paid Neon plan. Until then the demo keeps using Pollinations.

Deploy again with `bunx vercel@latest deploy --prod --yes` from the repository root.

## Beveiliging en snelheid

- **Koppen**: `helmet` zet de beveiligingskoppen en haalt `X-Powered-By` weg. De content policy staat uit, want de server stuurt geen HTML.
- **CORS**: alleen een origin uit `CLIENT_ORIGIN` krijgt antwoord, met `Authorization` in de lijst en `Vary: Origin`. Een andere origin krijgt geen CORS-koppen.
- **Proxy**: `trust proxy` staat op 1, want Vercel zet één proxy voor de functie. `true` zou een bezoeker een vals IP laten sturen en zo de rate limit omzeilen.
- **Lichaam**: het verzoek mag 10 kB zijn, veel meer dan de 1.000 tekens van een vraag.
- **Rate limits**: 120 verzoeken per minuut voor de hele API en 20 voor chat en export. Een 429 heeft `Retry-After` en de `RateLimit-*`-koppen.
- **Cache**: API-antwoorden krijgen `Cache-Control: no-store` en ETags staan uit, zodat geen proxy of browser een gesprek bewaart.
- **Fouten**: elke route antwoordt in JSON. Een onbekend pad geeft 404 JSON, een crash geeft 500 JSON met het correlatie-id; de details blijven in de log.
- **Database**: één kleine pool per instantie (3 verbindingen, 5 s idle) met `statement_timeout` en `query_timeout` van 8 s. Een grote pool maal veel instanties raakt de verbindingslimiet van de branch kwijt.
- **Schrijven**: het gesprek gaat met één `unnest`-insert naar de database in plaats van één rondgang per bericht.
- **Streaming**: `X-Accel-Buffering: no` en `no-transform` houden het antwoord niet tegen, en een `: ping` elke 15 seconden houdt een stille verbinding open terwijl het model denkt.
- **Log**: de health-check staat op `debug` en een verzoek trager dan 2 s geeft een waarschuwing.
- **Stoppen**: een lokale server sluit op SIGTERM of SIGINT de pool en het proces.

## Dependency maintenance

All packages were updated in December 2026.

- `bun update`: updates every package inside the ranges in `package.json`.
- `bun audit`: checks the lockfile for known vulnerabilities.
- `bunx npm-check-updates -u --workspaces`: raises the ranges to the latest versions.
- **TypeScript** stays on 5.9.3 and **ESLint** on 9.39.5. TypeScript 7 is a major rewrite, and ESLint 10 does not work with `eslint-plugin-react` 7 yet.

## Troubleshooting

- **React Markdown error**: versions ≥9 disallow `className` on `<ReactMarkdown>`. Wrap it in a styled container (already in the code).
- **No response from chat**: check the server logs and make sure Ollama is reachable.
- **Ollama failures**: confirm the model exists (`ollama list`) and matches `OLLAMA_MODEL`. `GET /api/models` shows what the server sees.
- **Slow first answer**: Ollama loads the model on the first request. The server keeps it loaded for 30 minutes.
- **Proxy issues**: set `VITE_API_BASE_URL` to the server origin, without `/api`, or configure your proxy.

---

Created by **Hamed Sadim** — [Portfolio](https://hamedsadim-portfolio.vercel.app)
