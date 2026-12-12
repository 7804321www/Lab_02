import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import { rateLimit } from 'express-rate-limit';
import swaggerUi from 'swagger-ui-express';
import { swaggerSpecs } from './config/swagger.js';
import routes from './routes/index.js';
import { notFoundHandler, errorHandler } from './middleware/errorHandler.js';

// app.js лише збирає застосунок і не запускає сервер — це дозволяє імпортувати його в тестах
const app = express();

// Безпечні HTTP-заголовки
app.use(helmet());

// Дозволяємо запити лише з адреси фронтенду
app.use(
  cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
    credentials: true,
  })
);

// Обмеження частоти запитів до API з однієї IP-адреси
app.use(
  '/api/',
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: Number(process.env.RATE_LIMIT) || 100,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    message: { error: 'Забагато запитів з цієї IP-адреси, спробуйте пізніше' },
  })
);

app.use(express.json({ limit: '100kb' }));

// Логування запитів (у тестах вимкнено, щоб не засмічувати вивід)
if (process.env.NODE_ENV !== 'test') {
  app.use((req, res, next) => {
    console.log(`${new Date().toISOString()} ${req.method} ${req.originalUrl}`);
    next();
  });
}

// Перевірка працездатності сервера
app.get('/health', (req, res) => {
  res.json({ status: 'ok', uptime: process.uptime() });
});

// Документація API
app.get('/api-docs.json', (req, res) => res.json(swaggerSpecs));
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpecs, { explorer: true }));

// API
app.use('/api', routes);

// Обробка помилок (підключається після маршрутів)
app.use(notFoundHandler);
app.use(errorHandler);

export default app;
