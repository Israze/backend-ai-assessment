const { Router } = require('express');
const { isReachable } = require('../lib/ollama');
const logger = require('../logger');

const router = Router();

router.get('/', async (req, res) => {
  const { requestId } = req;
  try {
    const reachable = await isReachable(requestId);
    const status = reachable ? 200 : 503;

    logger.info('health check result', { requestId, ollamaReachable: reachable });

    return res.status(status).json({
      ok:     reachable,
      ollama: reachable ? 'reachable' : 'unreachable'
    });
  } catch (err) {
    logger.error('health check failed', { requestId, err });
    return res.status(503).json({ ok: false, ollama: 'unreachable' });
  }
});

module.exports = router;
