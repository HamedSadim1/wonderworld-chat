# Stad Antwerpen chat server

Express 5 API for the chat: it answers with server-sent events, stores the
conversation and calls the Neon services. The client talks to `/api/*`.

## Run

```bash
bun install
bun run index.ts
```

The server reads `.env` and `../../.env`, so a `neon deploy` in the repository
root is enough. Without `DATABASE_URL` the conversations stay in memory.

## Environment

`config.ts` validates every value with Zod and documents the defaults. The
important ones:

- `LLM_PROVIDER` (`ollama`, `openai`, `neon`) with `LLM_BASE_URL`, `LLM_MODEL`
  and `LLM_API_KEY` for a hosted model.
- `DATABASE_URL` for Neon Postgres, plus the other `NEON_*` values for auth,
  storage and Realtime.
- `CLIENT_ORIGIN` with the origins that may call the API from a browser.
- `RATE_LIMIT_WINDOW_MS`, `RATE_LIMIT_MAX` and `RATE_LIMIT_API_MAX`.

## Routes

- `GET /api/health`: `model`, `provider` and `database`.
- `POST /api/chat`: the body holds `prompt`, `conversationId` and an optional
  `model`. The answer streams as server-sent events.
- `GET /api/history?id=`: the stored transcript.
- `GET /api/export?id=`: writes the transcript to the bucket and returns a
  signed link that downloads a file.
- `POST /api/live?id=`: a sealed query for Neon Realtime.
- `GET /api/session`: the user id behind a Neon Auth token.
- `GET /api/function`: calls the Neon Function.

Every route is one path segment after `/api`, because the hosting function
only receives one.

## Security

- `helmet` sets the security headers and removes `X-Powered-By`. The content
  policy is off because the server sends no HTML.
- CORS answers only a known origin from `CLIENT_ORIGIN`, with `Authorization`
  in the allow list, `Vary: Origin` and a preflight cache of 10 minutes.
- `trust proxy` is 1: Vercel puts one proxy in front of the function. A value
  of `true` would let a visitor forge an address and skip the rate limit.
- The body limit is 10 kB, far above the 1,000 characters a prompt may hold.
- Two rate limits: 120 requests a minute for the whole API, and 20 for chat
  and export. A 429 carries `Retry-After` and the `RateLimit-*` headers.
- API answers carry `Cache-Control: no-store`, and ETags are off, so no proxy
  or browser keeps a conversation.
- Every answer has a JSON body. An unknown path returns 404 JSON, a crash
  returns 500 JSON with the correlation id, and the details stay in the log.
- A malformed token is rejected and the request continues as a visitor; the
  server never trusts the client for a user id.

## Speed

- One small Postgres pool per instance (3 connections, 5 s idle), with
  `statement_timeout` and `query_timeout` of 8 s, `keepAlive` and
  `maxLifetimeSeconds`. Many instances with a big pool would exhaust the
  branch connection limit.
- The transcript is written with one `unnest` insert instead of one round trip
  per message (up to fifty per answer).
- Server-sent events set `X-Accel-Buffering: no` and `no-transform`, so a proxy
  does not hold the answer back. A `: ping` comment every 15 s keeps a quiet
  connection open while the model thinks.
- Health checks are logged at `debug`; a request slower than 2 s is logged as
  a warning.
- A local server stops on SIGTERM/SIGINT, closes the pool and exits.

## Tests

`bun run typecheck` at the repository root, `bunx prettier --check .`, and
`cd packages/client && bunx eslint .`.
