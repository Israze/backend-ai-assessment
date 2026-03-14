require('dotenv').config();

module.exports = {
  PORT:             process.env.PORT             || '3002',
  OLLAMA_BASE_URL:  process.env.OLLAMA_BASE_URL  || 'http://localhost:11434',
  OLLAMA_MODEL:     process.env.OLLAMA_MODEL     || 'llama3.2',
  BINANCE_BASE_URL: process.env.BINANCE_BASE_URL || 'https://api.binance.com',
};
