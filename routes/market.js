const { Router } = require('express');
const { getBtcPrice, getKlines } = require('../lib/market');
const logger = require('../logger');

const router = Router();

router.get('/price', async (req, res) => {
  const { requestId } = req;
  try {
    const price = await getBtcPrice(requestId);
    return res.json({ symbol: 'BTCUSDT', price });
  } catch (err) {
    logger.error('failed to fetch BTC price', { requestId, err });
    return res.status(502).json({ error: 'Failed to fetch price from upstream' });
  }
});

const VALID_INTERVALS = new Set([
  '1s', '1m', '3m', '5m', '15m', '30m',
  '1h', '2h', '4h', '6h', '8h', '12h',
  '1d', '3d', '1w', '1M'
]);

router.get('/klines', async (req, res) => {
  const { requestId } = req;
  const interval = req.query.interval || '1h';
  const rawLimit = req.query.limit;
  const limit    = rawLimit !== undefined ? parseInt(rawLimit, 10) : 24;

  if (!VALID_INTERVALS.has(interval)) {
    logger.warn('invalid interval requested', { requestId, interval });
    return res.status(400).json({
      error: `Invalid interval "${interval}". Must be one of: ${[...VALID_INTERVALS].join(', ')}`
    });
  }

  if (!Number.isInteger(limit) || limit < 1 || limit > 1000) {
    logger.warn('invalid limit requested', { requestId, limit: rawLimit });
    return res.status(400).json({ error: 'limit must be an integer between 1 and 1000' });
  }

  try {
    const klines = await getKlines(requestId, interval, limit);
    return res.json({ symbol: 'BTCUSDT', interval, limit, klines });
  } catch (err) {
    logger.error('failed to fetch klines', { requestId, err });
    return res.status(502).json({ error: 'Failed to fetch klines from upstream' });
  }
});

module.exports = router;
