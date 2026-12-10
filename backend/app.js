import express           from "express";
import path              from "path";
import { fileURLToPath } from "url";
import cookieParser      from "cookie-parser";
import logger            from "morgan";
import cors              from "cors";
import helmet            from "helmet";

import indexRouter       from "./routes/index.js";
//import intakeRouter      from "./routes/intake.js"; //deleted

import v1Router          from "./routes/v1/index.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// Security & logging middleware (relaxed CSP for local inline test form)
app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors());
app.use(logger("dev"));

// Body parsers: handles BOTH JSON API calls and HTML <form> submissions
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Static files (serves public/index.html at http://localhost:3000)
app.use(express.static(path.join(__dirname, "public")));

// Routes
app.use("/", indexRouter);
//app.use("/intake", intakeRouter); ///deleted

app.use ("/api/v1", v1Router);

// Catch 404 and forward to error handler
app.use((req, res, next) => {
  const err = new Error(`Not Found: ${req.method} ${req.originalUrl}`);
  err.status = 404;
  next(err);
});

// Express 5 global error handler (catches async route errors automatically)
app.use((err, req, res, next) => {
  const status = err.status || 500;
  res.status(status).json({
    error: err.message || "Internal Server Error",
    status,
  });
});

export default app;
