import express from "express";
import cors from "cors";
import helmet from "helmet";
import authRoutes from "./modules/auth/auth.routes.js";
import { protect } from "./middlewares/auth.middleware.js";
import taskRoutes from "./modules/tasks/task.routes.js";
import focusRoutes from "./modules/focus/focus.routes.js";

import { errorHandler } from "./middlewares/error.middleware.js";

const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json());
app.use("/api/tasks", taskRoutes);
app.use("/api/focus", focusRoutes);

// Health check (interviewers LOVE this)
app.get("/health", (req, res) => {
  res.status(200).json({ status: "OK", uptime: process.uptime() });
});

app.get("/api/protected", protect, (req, res) => {
  res.json({
    success: true,
    message: "Access granted",
    user: req.user,
  });
});

// API routes go here later
app.use("/api/auth", authRoutes);

app.use(errorHandler);

export default app;
