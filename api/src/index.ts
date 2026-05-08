import "dotenv/config";
import express, { Request, Response, NextFunction } from "express";
import cors from "cors";
import { createServer } from "http";
import { prisma } from "./lib/prisma";
import { createSocketServer } from "./lib/socket";
import { errorHandler } from "./middleware/error";
import authRoutes from "./routes/auth";
import workspaceRoutes from "./routes/workspaces";
import channelRoutes from "./routes/channels";
import messageRoutes from "./routes/messages";
import { messageActionsRouter } from "./routes/messages";
import searchRoutes from "./routes/search";

const app = express();
const server = createServer(app);

// Create Socket.IO server
const io = createSocketServer(server);

// Make io available on requests for route handlers that need to emit
app.use((req: Request, _res: Response, next: NextFunction) => {
  (req as Request & { io: typeof io }).io = io;
  next();
});

// Middleware
app.use(
  cors({
    origin: process.env.CORS_ORIGIN || "*",
    credentials: true,
  })
);
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

// Health check
app.get("/health", (_req: Request, res: Response) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/workspaces", workspaceRoutes);
app.use("/api/workspaces/:id/channels", channelRoutes);
app.use("/api/channels/:id/messages", messageRoutes);
app.use("/api/messages", messageActionsRouter);
app.use("/api/search", searchRoutes);

// 404 handler
app.use((_req: Request, res: Response) => {
  res.status(404).json({
    error: {
      code: "NOT_FOUND",
      message: "Route not found",
    },
  });
});

// Global error handler
app.use(errorHandler);

// Graceful shutdown
const PORT = parseInt(process.env.PORT || "3001", 10);

const httpServer = server.listen(PORT, () => {
  console.log(`[Server] Slack API running on port ${PORT}`);
});

async function gracefulShutdown(signal: string) {
  console.log(`[Server] Received ${signal}, shutting down gracefully...`);

  // Close HTTP server (stop accepting new connections)
  httpServer.close(() => {
    console.log("[Server] HTTP server closed");
  });

  // Close Socket.IO (disconnect all clients)
  io.close(() => {
    console.log("[Server] Socket.IO closed");
  });

  // Disconnect Prisma
  await prisma.$disconnect();
  console.log("[Server] Prisma disconnected");

  process.exit(0);
}

process.on("SIGTERM", () => gracefulShutdown("SIGTERM"));
process.on("SIGINT", () => gracefulShutdown("SIGINT"));

// Handle uncaught errors
process.on("uncaughtException", (err) => {
  console.error("[Fatal] Uncaught exception:", err);
  process.exit(1);
});

process.on("unhandledRejection", (reason) => {
  console.error("[Fatal] Unhandled rejection:", reason);
});
