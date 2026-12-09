import { toNodeHandler } from "better-auth/node";
import cors from "cors";
import express from "express";
import helmet from "helmet";
import { connectMongooseDB } from "./config/db.js";
import { env } from "./config/env.js";
import { auth } from "./lib/auth.js";
import { errorHandler } from "./middlewares/error-handler.js";
import { notFoundMiddleware } from "./middlewares/not-found.js";
import { snippetRouter } from "./routes/snippet.js";
import { folderRouter } from "./routes/folder.js";
import { reportRouter } from "./routes/reports.js";
import { notebookRouter } from "./routes/notebook.js";
import { restoreRouter } from "./routes/restore.js";
import { pinFavRouter } from "./routes/pin-fav.js";
import { searchRouter } from "./routes/search.js";
export const app = express();
app.disable("x-powered-by");
app.use(
  helmet({
    contentSecurityPolicy: false,
  }),
);
app.use(cors({ origin: [env.CORS_ORIGIN, "http://localhost:3000"], credentials: true }));
await connectMongooseDB();
app.get("/", (_req, res) => {
  res.json({
    name: "CWAD Fullstack API",
    version: "1.0.0",
    status: "running",
  });
});
app.all("/api/auth/{*path}", toNodeHandler(auth));
app.use(express.json({ limit: "1mb" }));

// business routes
app.use("/api", searchRouter);
app.use("/api", snippetRouter);
app.use("/api", folderRouter);
app.use("/api", reportRouter);
app.use("/api", notebookRouter);
app.use("/api", restoreRouter);
app.use("/api", pinFavRouter);

app.use(notFoundMiddleware);
app.use(errorHandler);
