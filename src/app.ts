import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';

// Import routes
import authRoutes from '@modules/auth/auth.routes';
import userRoutes from '@modules/user/user.routes';
import dailyLogRoutes from '@modules/daily-log/dailyLog.routes';
import fitnessRoutes from '@modules/fitness/fitness.routes';
import insightRoutes from '@modules/insight/insight.routes';
import taskRoutes from '@modules/task/task.routes';
import habitRoutes from '@modules/habit/habit.routes';

// Import middleware
import { errorHandler } from '@middlewares/errorHandler';
import { RATE_LIMIT_CONFIG } from '@shared/constants';

// Create Express app
const app = express();

// Security middleware
app.use(helmet());

// CORS configuration
app.use(cors({
  origin: process.env.CORS_ORIGIN || '*',
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true,
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: RATE_LIMIT_CONFIG.WINDOW_MS,
  max: RATE_LIMIT_CONFIG.MAX_REQUESTS,
  message: {
    success: false,
    message: 'Too many requests, please try again later.',
  },
  standardHeaders: true,
  legacyHeaders: false,
});
app.use('/api/', limiter);

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Logging middleware
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Life OS API is running',
    timestamp: new Date().toISOString(),
  });
});

// API routes
const apiRouter = express.Router();

// Mount module routes
apiRouter.use('/auth', authRoutes);
apiRouter.use('/user', userRoutes);
apiRouter.use('/daily-log', dailyLogRoutes);
apiRouter.use('/fitness', fitnessRoutes);
apiRouter.use('/insights', insightRoutes);
apiRouter.use('/tasks', taskRoutes);
apiRouter.use('/habits', habitRoutes);

// Mount API routes under /api
app.use('/api', apiRouter);

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.originalUrl} not found`,
  });
});

// Global error handler
app.use(errorHandler);

export default app;