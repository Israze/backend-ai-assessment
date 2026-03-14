const express = require('express');
const { PORT } = require('./config/env');
const logger = require('./logger');
const requestLogger = require('./middleware/requestLogger');

const healthRouter = require('./routes/health');
const marketRouter = require('./routes/market');
const askRouter    = require('./routes/ask');

const app = express();

app.use(express.json());
app.use(requestLogger);

app.use('/api/health', healthRouter);
app.use('/api/market', marketRouter);
app.use('/api/ask',    askRouter);

// 404 handler
app.use((req, res) => {
  logger.warn('route not found', { method: req.method, path: req.path });
  res.status(404).json({ error: 'Not found' });
});

// Global error handler
app.use((err, req, res, _next) => {
  logger.error('unhandled express error', { requestId: req.requestId, err });
  res.status(500).json({ error: 'Internal server error' });
});

app.listen(PORT, () => {
  logger.info('server started', { port: PORT, env: process.env.NODE_ENV || 'development' });
});
