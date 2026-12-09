import "dotenv/config";
import path from "path";
import express, { NextFunction, Request, Response } from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import mongoose from "mongoose";
import { connectDB } from "./config/db";
import authRoutes from "./routes/auth";
import dashboardRoutes from "./routes/dashboard";
import eventRoutes from "./routes/events";
import publicRoutes from "./routes/public";
import uploadRoutes from "./routes/uploads";

const app = express();
const PORT = Number(process.env.PORT) || 4000;
const FRONTEND_URL = process.env.FRONTEND_URL || "http://localhost:3000";

app.use(
  cors({
    origin: FRONTEND_URL,
    credentials: true,
  })
);
app.use(express.json({ limit: "2mb" }));
app.use(cookieParser());

// Serve uploaded images (organization logos, event banners, event logos) from /uploads.
app.use("/uploads", express.static(path.join(process.cwd(), "uploads")));

app.get("/api/health", async (_req: Request, res: Response) => {
  const readyState = mongoose.connection.readyState;
  res.json({
    ok: true,
    service: "event-platform-backend",
    dbConnected: readyState === 1,
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/events", eventRoutes);
app.use("/api/public", publicRoutes);
app.use("/api/uploads", uploadRoutes);

// Central error handler so route handlers stay clean and return consistent JSON.
app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  console.error("Unhandled backend error:", err);
  res.status(500).json({ error: "Internal server error" });
});

async function startServer() {
  if (process.env.MONGODB_URI) {
    try {
      await connectDB();
      console.log("Connected to MongoDB");
    } catch (error) {
      console.error("MongoDB initial connection failed:", error);
    }
  } else {
    console.warn("MONGODB_URI not set yet; skipping initial DB connection.");
  }

  app.listen(PORT, () => {
    console.log(`Backend server listening on http://localhost:${PORT}`);
  });
}

startServer();
