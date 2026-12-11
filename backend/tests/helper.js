// Test setup: starts an in-memory database and the app.
const { before, after, beforeEach } = require("node:test");
const { MongoMemoryServer } = require("mongodb-memory-server");
const mongoose = require("mongoose");
const supertest = require("supertest");

function setupApi(env = {}) {
  const ctx = {};

  before(async () => {
    ctx.mongo = await MongoMemoryServer.create();
    Object.assign(process.env, {
      NODE_ENV: "test",
      TEST_MONGODB_URI: ctx.mongo.getUri(),
      SECRET: "integration-test-secret",
      AUTH_RATE_LIMIT: "1000",
      ...env,
    });

    // Load the app after setting env so it uses the test database
    const app = require("../app");
    ctx.User = require("../models/user");
    ctx.Application = require("../models/application");
    ctx.api = supertest(app);
    await mongoose.connection.asPromise();
  });

  after(async () => {
    await mongoose.disconnect();
    await ctx.mongo.stop();
  });

  beforeEach(async () => {
    await ctx.User.deleteMany({});
    await ctx.Application.deleteMany({});
  });

  ctx.registerAndLogin = async (username, password = "s3cret-pass") => {
    await ctx.api.post("/api/users").send({ username, password }).expect(201);
    const res = await ctx.api
      .post("/api/login")
      .send({ username, password })
      .expect(200);
    return res.body.token;
  };

  return ctx;
}

const sample = {
  title: "Frontend Engineer",
  company: "Northwind",
  location: "Remote",
  status: "Applied",
  date: "2025-03-01T00:00:00.000Z",
};

module.exports = { setupApi, sample };
