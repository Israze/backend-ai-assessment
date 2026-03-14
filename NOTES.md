# Notes

## Market Data — Why Binance?

Binance offers a free, public REST API with no authentication required for read-only market data. It provides both real-time spot prices and historical candlestick (kline) data, which gives the AI enough context to answer questions about price trends — not just the current number.

No API key is needed for the two endpoints used:

- **Ticker price** — `GET /api/v3/ticker/price?symbol=BTCUSDT`
- **Klines** — `GET /api/v3/klines?symbol=BTCUSDT&interval=1h&limit=24`

## Project Structure

```
backend-ai-assessment/
├── server.js              # Entry point — starts Express, applies middleware
├── config/
│   └── env.js             # Centralised env-based configuration
├── lib/
│   ├── market.js          # Binance API client (price + klines)
│   └── ollama.js          # Ollama API client (health check + generate)
├── logger.js              # Structured logger (winston)
├── routes/
│   ├── health.js          # GET /api/health
│   ├── market.js          # GET /api/market/price, /api/market/klines
│   └── ask.js             # POST /api/ask
├── middleware/
│   └── requestLogger.js   # Attaches a unique request ID and logs every request/response
├── .env.example           # Template for environment variables
├── NOTES.md               # This file
└── package.json
```

Each file has one job. Routes handle HTTP, lib files talk to external services, config centralises environment variables.

## Design Goals

**Every request is traceable.** A unique ID is attached to each request and included in every log line it touches, so debugging production issues is straightforward.

**Fail clearly.** If Binance is down, the API says so. If Ollama isn't running, the API says that too — with a specific status code and message rather than a generic 500.

**Keep the prompt lean.** The `/api/ask` endpoint injects the latest price and the last 12 hourly candles into the system prompt, giving the model enough market context to answer meaningfully without bloating the token count.

## Trade-offs

- **Local AI only.** The app talks to a locally running Ollama instance. This keeps costs at zero and data private, but means the AI endpoints won't work without Ollama installed and a model pulled.
- **No caching.** Every request to `/api/ask` makes fresh calls to Binance. For a production system you'd want to cache price and klines for 10–30 seconds to avoid hammering the upstream API.
- **Prompt uses last 12 candles, not all 24.** Sending all 24 candles makes the prompt longer and inference slower with no meaningful improvement in answer quality. The full 24 are still available via `/api/market/klines`.
- **Synchronous response.** The `/api/ask` endpoint waits for Ollama to finish generating before responding. This is simple but means the client blocks until the full answer is ready, which can feel slow on CPU-only machines.

## How I'd Extend It

- **Response streaming.** Ollama natively supports streaming via `"stream": true`. Piping tokens back to the client as Server-Sent Events (SSE) would make the experience feel much more responsive, especially on slower hardware.
- **Market data caching.** A short-lived in-memory cache (or Redis for multi-instance deployments) with a 10–15 second TTL on price and kline data. This reduces Binance API calls dramatically under load without sacrificing data freshness.
- **Rate limiting.** Add `express-rate-limit` on `/api/ask` to prevent abuse — AI inference is the most expensive operation in the stack.
- **Input validation.** Use a schema validator like `zod` or `joi` on the request body for `/api/ask` and query params for `/api/market/klines` to reject bad input early.
- **WebSocket price feed.** Binance offers a WebSocket stream (`wss://stream.binance.com`) for real-time price updates. This would enable a push-based architecture instead of polling.
- **Conversation history.** Store the last N exchanges in memory and pass them to Ollama as context, allowing follow-up questions like "What about the last week?" without repeating the setup.

## Testing Approach

If I were adding tests, I'd focus on:

- **Unit tests** for `lib/market.js` and `lib/ollama.js` — mock HTTP calls with `nock` or `msw` and verify correct parsing, timeout handling, and error propagation.
- **Route integration tests** with `supertest` — spin up the Express app, mock the lib layer, and assert correct status codes, response shapes, and error messages.
- **Health endpoint** — verify it returns the right shape when Ollama is reachable vs. unreachable.

## Known Issues

- **Ollama response time is slow on CPU.** On machines without a GPU, generating a response can take 30–90 seconds. The nginx and axios timeouts are set to 120 seconds to account for this, but it can feel unresponsive.
- **No model validation.** If the `OLLAMA_MODEL` value in `.env` doesn't match a model you've actually pulled, Ollama returns an error. Run `ollama list` to see what's available.
- **No retry logic on Binance calls.** If a Binance request fails mid-inference (e.g. transient network blip), the `/api/ask` endpoint will return an error rather than retrying. A simple retry with exponential backoff would improve resilience.