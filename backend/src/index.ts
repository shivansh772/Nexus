import express from "express";
import http from "node:http";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import { Server as SocketServer } from "socket.io";
import { apiRateLimiter } from "./middleware/rateLimiter.js";
import { errorHandler } from "./middleware/errorHandler.js";
import { sentryErrorHandler, initSentry } from "./lib/sentry.js";
import { env } from "./lib/env.js";
import { apiRouter } from "./routes/index.js";
import { startWorkers } from "./workers/contentRefresh.js";

const app = express();
const server = http.createServer(app);
const io = new SocketServer(server, {
  cors: {
    origin: env.FRONTEND_URL,
    credentials: true
  }
});

initSentry();

app.use(cors({ origin: env.FRONTEND_URL, credentials: true }));
app.use(helmet());
app.use(express.json({ limit: "1mb" }));
app.use(morgan("dev"));
app.use(apiRateLimiter);
app.use("/api", apiRouter);

io.on("connection", (socket) => {
  socket.on("nexus:subscribe", (userId: string) => {
    socket.join(`user:${userId}`);
  });
});

app.use(sentryErrorHandler());
app.use(errorHandler);

startWorkers();

server.listen(env.PORT, () => {
  console.log(`Nexus backend listening on http://localhost:${env.PORT}`);
});
