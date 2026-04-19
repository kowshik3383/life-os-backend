import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import rateLimit from "express-rate-limit";

// Routes
import authRoutes from "@modules/auth/auth.routes";
import userRoutes from "@modules/user/user.routes";
import dailyLogRoutes from "@modules/daily-log/dailyLog.routes";
import fitnessRoutes from "@modules/fitness/fitness.routes";
import insightRoutes from "@modules/insight/insight.routes";
import taskRoutes from "@modules/task/task.routes";
import habitRoutes from "@modules/habit/habit.routes";

// Docs
import { swaggerRouter, redocRouter, openApiSpec } from "@modules/docs";

// Middleware
import { errorHandler } from "@middlewares/errorHandler";
import { RATE_LIMIT_CONFIG } from "@shared/constants";

const app = express();

app.use(
  helmet({
    contentSecurityPolicy:
      process.env.NODE_ENV === "production" ? undefined : false,
  }),
);
app.use(
  cors({
    origin: process.env.CORS_ORIGIN || "*",
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: true,
  }),
);

const limiter = rateLimit({
  windowMs: RATE_LIMIT_CONFIG.WINDOW_MS,
  max: RATE_LIMIT_CONFIG.MAX_REQUESTS,
  message: {
    success: false,
    message: "Too many requests, please try again later.",
  },
  standardHeaders: true,
  legacyHeaders: false,
});
app.use("/api", limiter);

app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

if (process.env.NODE_ENV === "development") {
  app.use(morgan("dev"));
}

app.get("/openapi.json", (req, res) => {
  res.json(openApiSpec);
});

app.use("/docs/swagger", swaggerRouter);
app.use("/docs/redoc", redocRouter);

app.get("/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Life OS API is running",
    timestamp: new Date().toISOString(),
  });
});

const apiRouter = express.Router();

apiRouter.use("/auth", authRoutes);
apiRouter.use("/user", userRoutes);
apiRouter.use("/daily-log", dailyLogRoutes);
apiRouter.use("/fitness", fitnessRoutes);
apiRouter.use("/insights", insightRoutes);
apiRouter.use("/tasks", taskRoutes);
apiRouter.use("/habits", habitRoutes);

app.use("/api", apiRouter);

app.use("*", (req, res) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.originalUrl} not found`,
  });
});

app.use(errorHandler);

export default app;
