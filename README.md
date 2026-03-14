# AI Bitcoin Trading Backend

A Node.js Express API that fetches live Bitcoin market data from Binance and integrates a local Ollama model for AI-powered Q&A with market context.

## Live API

**Base URL:** `http://145.241.252.245`

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/health` | Service health check, pings Ollama |
| GET | `/api/market/price` | Current BTC/USDT spot price |
| GET | `/api/market/klines` | Hourly candlestick data (`?interval=1h&limit=24`) |
| POST | `/api/ask` | AI Q&A with live market context (`{ "question": "..." }`) |

## Quick Start

```bash
git clone https://github.com/YOUR_USERNAME/backend-ai-assessment.git
cd backend-ai-assessment
cp .env.example .env
npm install
npm start
```

Server runs at `http://localhost:3002` by default.

### Prerequisites

- Node.js 18+
- Ollama running locally (required for `/api/health` and `/api/ask`)
- A pulled model (e.g. `ollama pull llama3.2`)

### Environment Variables

See `.env.example`:

```
PORT=3002
OLLAMA_BASE_URL=http://localhost:11434
OLLAMA_MODEL=llama3.2
BINANCE_BASE_URL=https://api.binance.com
```

## Project Structure

```
backend-ai-assessment/
├── server.js                # Entry point
├── config/
│   └── env.js               # Centralised env-based config
├── lib/
│   ├── market.js            # Binance API client
│   └── ollama.js            # Ollama API client
├── routes/
│   ├── health.js            # GET /api/health
│   ├── market.js            # GET /api/market/price, /api/market/klines
│   └── ask.js               # POST /api/ask
├── middleware/
│   └── requestLogger.js     # Request ID + structured logging
├── logger.js                # Logger configuration
├── nginx.conf               # Nginx reverse proxy config
├── .env.example             # Environment variable template
└── NOTES.md                 # Design choices and trade-offs
```

## Design Decisions

Full details in [NOTES.md](./NOTES.md). Key points:

- **Binance public API** — free, no auth required, provides both spot prices and kline data
- **Structured logging** — every request traced with a unique ID, no `console.*`
- **Graceful degradation** — if Ollama or Binance is down, the API responds with clear error messages and appropriate status codes
- **Lean AI prompts** — last 12 candles injected as context, balancing inference speed with data relevance

## Deployment

Deployed on Oracle Cloud behind nginx as a reverse proxy. See `nginx.conf` for the configuration.
