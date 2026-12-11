const jwt = require("jsonwebtoken");
const User = require("../models/user");
const logger = require("./logger");

// Gets the token from the Authorization header.
function tokenExtractor(request, response, next) {
  const authorization = request.get("authorization");
  request.token =
    authorization && authorization.startsWith("Bearer ")
      ? authorization.slice("Bearer ".length)
      : null;
  next();
}

// Checks the token and saves the logged-in user on request.user.
async function requireUser(request, response, next) {
  if (!request.token) {
    return response.status(401).json({ error: "token missing" });
  }
  const decoded = jwt.verify(request.token, process.env.SECRET);
  const user = decoded.id ? await User.findById(decoded.id) : null;
  if (!user) {
    return response.status(401).json({ error: "user not found or token invalid" });
  }
  request.user = user;
  next();
}

function unknownEndpoint(request, response) {
  response.status(404).json({ error: "unknown endpoint" });
}

// Turns errors into clear responses for the client.
// eslint-disable-next-line no-unused-vars
function errorHandler(error, request, response, next) {
  if (error.name === "CastError") {
    return response.status(400).json({ error: "malformatted id" });
  }
  if (error.name === "ValidationError") {
    return response.status(400).json({ error: error.message });
  }
  if (error.code === 11000) {
    return response.status(409).json({ error: "username is already taken" });
  }
  if (error.name === "JsonWebTokenError") {
    return response.status(401).json({ error: "token invalid" });
  }
  if (error.name === "TokenExpiredError") {
    return response.status(401).json({ error: "token expired" });
  }
  if (error.type === "entity.parse.failed") {
    return response.status(400).json({ error: "malformed JSON body" });
  }
  if (error.type === "entity.too.large") {
    return response.status(413).json({ error: "request body too large" });
  }

  logger.error(error);
  return response.status(500).json({ error: "internal server error" });
}

module.exports = { tokenExtractor, requireUser, unknownEndpoint, errorHandler };
