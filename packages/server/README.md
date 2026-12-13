# Stad Antwerpen chat server

To install dependencies:

```bash
bun install
```

To run:

```bash
bun run index.ts
```

This project was created using `bun init` in bun v1.2.21. [Bun](https://bun.com) is a fast all-in-one JavaScript runtime.

## Ollama configuration

The chat service calls a local [Ollama](https://ollama.com) instance. Make sure you have a model pulled (`ollama pull gemma3:4b`) and that the daemon runs at the URL in `OLLAMA_BASE_URL` (default `http://127.0.0.1:11434`). Tune the model, temperature and token limit through the variables listed in `.env.example`. The server loads `.env` itself. `GET /api/models` lists the models that Ollama has installed; if `OLLAMA_MODEL` is missing, the server picks an installed model.
