const { Router } = require('express');
const { getBtcPrice, getKlines } = require('../lib/market');
const { generate } = require('../lib/ollama');
const logger = require('../logger');

const router = Router();

// Binance kline format: [openTime, open, high, low, close, volume, closeTime, ...]
function buildPrompt(question, price, klines) {
  const candleSummary = klines
    .slice(-12)
    .map((k, i) => {
      const [, open, high, low, close] = k;
      return `Candle ${i + 1}: open=${open}, high=${high}, low=${low}, close=${close}`;
    })
    .join('\n');

  return `You are a knowledgeable cryptocurrency market analyst.

Current BTC/USDT spot price: $${price}

Recent 1-hour candlestick data (last 12 candles, newest last):
${candleSummary}

User question: ${question}

Provide a clear, concise answer based on the data above. Do not fabricate figures not present in the data.`;
}

router.post('/', async (req, res) => {
  const { requestId } = req;
  const { question } = req.body;

  if (!question || typeof question !== 'string' || question.trim().length === 0) {
    return res.status(400).json({ error: 'Body must contain a non-empty "question" string' });
  }

  logger.info('ask request received', { requestId, question });

  try {
    const [price, klines] = await Promise.all([
      getBtcPrice(requestId),
      getKlines(requestId, '1h', 24)
    ]);

    const prompt = buildPrompt(question.trim(), price, klines);
    logger.debug('prompt built', { requestId, promptLength: prompt.length });

    const answer = await generate(prompt, requestId);

    return res.json({ answer });
  } catch (err) {
    logger.error('ask endpoint failed', { requestId, err });

    const url = err.config?.url || '';
    if (url.includes('binance')) {
      return res.status(502).json({ error: 'Failed to fetch market data from Binance' });
    }
    if (url.includes('11434') || url.includes('ollama')) {
      return res.status(503).json({ error: 'Ollama service unavailable' });
    }

    return res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;
