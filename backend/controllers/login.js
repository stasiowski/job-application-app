// Logs a user in and returns a token.
const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt");
const loginRouter = require("express").Router();
const User = require("../models/user");

// Used for unknown users so every login takes the same time.
const DUMMY_HASH = bcrypt.hashSync("not-a-real-password", 10);

loginRouter.post("/", async (request, response) => {
  const { username, password } = request.body ?? {};

  if (typeof username !== "string" || typeof password !== "string") {
    return response.status(400).json({ error: "username and password are required" });
  }

  // Find the user and check the password
  const user = await User.findOne({ username });
  const passwordCorrect = await bcrypt.compare(
    password,
    user ? user.passwordHash : DUMMY_HASH,
  );

  if (!(user && passwordCorrect)) {
    return response.status(401).json({
      error: "invalid username or password",
    });
  }

  const userForToken = {
    username: user.username,
    id: user._id,
  };

  // Token lasts 7 days
  const token = jwt.sign(userForToken, process.env.SECRET, {
    expiresIn: "7d",
  });

  response.status(200).send({ token, username: user.username });
});

module.exports = loginRouter;
