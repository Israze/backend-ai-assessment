const axios = require('axios');
const { BINANCE_BASE_URL } = require('../config/env');
const logger = require('../logger');

async function getBtcPrice(requestId) {
  logger.debug('fetching BTC/USDT price from Binance', { requestId });

  const response = await axios.get(`${BINANCE_BASE_URL}/api/v3/ticker/price`, {
    params: { symbol: 'BTCUSDT' },
    timeout: 10000
  });

  const { price } = response.data;
  logger.info('fetched BTC price', { requestId, price });
  return price;
}

async function getKlines(requestId, interval = '1h', limit = 24) {
  logger.debug('fetching klines from Binance', { requestId, interval, limit });

  const response = await axios.get(`${BINANCE_BASE_URL}/api/v3/klines`, {
    params: { symbol: 'BTCUSDT', interval, limit },
    timeout: 10000
  });

  logger.info('fetched klines', { requestId, count: response.data.length });
  return response.data;
}

module.exports = { getBtcPrice, getKlines };
