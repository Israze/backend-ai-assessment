const { v4: uuidv4 } = require('uuid');
const logger = require('../logger');

function requestLogger(req, res, next) {
  const requestId = uuidv4();

  req.requestId = requestId;
  res.setHeader('X-Request-Id', requestId);

  logger.info('incoming request', {
    requestId,
    method: req.method,
    path:   req.path,
    query:  req.query,
    ip:     req.ip
  });

  const start = Date.now();

  res.on('finish', () => {
    logger.info('request completed', {
      requestId,
      method:     req.method,
      path:       req.path,
      statusCode: res.statusCode,
      durationMs: Date.now() - start
    });
  });

  next();
}

module.exports = requestLogger;
