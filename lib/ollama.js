const axios = require('axios');
const { OLLAMA_BASE_URL, OLLAMA_MODEL } = require('../config/env');
const logger = require('../logger');

async function isReachable(requestId) {
  try {
    await axios.get(`${OLLAMA_BASE_URL}/`, { timeout: 3000 });
    return true;
  } catch {
    logger.warn('Ollama unreachable', { requestId });
    return false;
  }
}

async function generate(prompt, requestId) {
  logger.debug('sending prompt to Ollama', { requestId, promptLength: prompt.length });

  const response = await axios.post(
    `${OLLAMA_BASE_URL}/api/generate`,
    { model: OLLAMA_MODEL, prompt, stream: false },
    { timeout: 120000 }
  );

  const answer = response.data.response;
  logger.info('received Ollama response', { requestId, answerLength: answer.length });
  return answer;
}

module.exports = { isReachable, generate };
