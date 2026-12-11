const path = require("path");
const fs = require("fs");
const express = require("express");
const helmet = require("helmet");
const { rateLimit } = require("express-rate-limit");
const mongoose = require("mongoose");
const config = require("./utils/config");
const logger = require("./utils/logger");
const middleware = require("./utils/middleware");
const applicationRouter = require("./controllers/applications");
const userRouter = require("./controllers/users");
const loginRouter = require("./controllers/login");

// Sets up the Express app: database, security and routes.
const app = express();

// Don't log the URI, it contains the database password.
logger.info("connecting to MongoDB");

mongoose
  .connect(config.uri, { family: 4 })
  .then(() => logger.info("connected to mongoDB"))
  .catch((error) => logger.error("MongoDB connection failed:", error.message));

// Set TRUST_PROXY=1 when hosted behind a proxy (e.g. Render) so we get the real user IP.
if (process.env.TRUST_PROXY) {
  app.set("trust proxy", Number(process.env.TRUST_PROXY) || process.env.TRUST_PROXY);
}

app.disable("x-powered-by");

// Adds security headers. Google Fonts is allowed so the fonts still load.
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        "style-src": ["'self'", "https://fonts.googleapis.com"],
        "font-src": ["'self'", "https://fonts.gstatic.com"],
      },
    },
  }),
);

// Limits login/sign-up attempts per IP to stop password guessing.
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: Number(process.env.AUTH_RATE_LIMIT) || 20,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { error: "Too many attempts. Wait a few minutes and try again." },
});

const distDir = path.join(__dirname, "dist");
app.use(express.static(distDir));
app.use(express.json({ limit: "10kb" }));
app.use(middleware.tokenExtractor);

// Routes
app.use("/api/login", authLimiter, loginRouter);
app.use("/api/users", authLimiter, userRouter);
app.use("/api/applications", applicationRouter);
app.use("/api", middleware.unknownEndpoint);

// Send the React app for any other page, so refreshing /login works.
const indexHtml = path.join(distDir, "index.html");
if (fs.existsSync(indexHtml)) {
  app.get("/{*splat}", (request, response) => response.sendFile(indexHtml));
}

app.use(middleware.unknownEndpoint);
app.use(middleware.errorHandler);

module.exports = app;
