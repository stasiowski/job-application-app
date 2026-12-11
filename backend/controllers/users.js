// Registers new users.
const usersRouter = require("express").Router();
const User = require("../models/user");
const bcrypt = require("bcrypt");

const USERNAME_PATTERN = /^[A-Za-z0-9_.-]{3,30}$/;
const MIN_PASSWORD = 8;
const MAX_PASSWORD = 72;

usersRouter.post("/", async (request, response) => {
  const { username, password } = request.body ?? {};

  if (typeof username !== "string" || !USERNAME_PATTERN.test(username)) {
    return response.status(400).json({
      error:
        "Username must be 3–30 characters: letters, numbers, dots, dashes or underscores.",
    });
  }
  if (
    typeof password !== "string" ||
    password.length < MIN_PASSWORD ||
    password.length > MAX_PASSWORD
  ) {
    return response.status(400).json({
      error: `Password must be ${MIN_PASSWORD}–${MAX_PASSWORD} characters.`,
    });
  }

  // Never store the plain password
  const saltRounds = 10;
  const passwordHash = await bcrypt.hash(password, saltRounds);

  const user = new User({ username, passwordHash });
  const savedUser = await user.save();
  response.status(201).json(savedUser);
});

module.exports = usersRouter;
