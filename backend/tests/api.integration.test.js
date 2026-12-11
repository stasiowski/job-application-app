// API tests using a temporary in-memory database. Run with `npm test`.
const { describe, it } = require("node:test");
const assert = require("node:assert/strict");
const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");
const { setupApi, sample } = require("./helper");

const ctx = setupApi();
const bearer = (token) => ({ Authorization: `Bearer ${token}` });

async function createApp(token, overrides = {}) {
  const res = await ctx.api
    .post("/api/applications")
    .set(bearer(token))
    .send({ ...sample, ...overrides })
    .expect(201);
  return res.body;
}

describe("POST /api/users", () => {
  it("creates a user and never returns the password hash", async () => {
    const res = await ctx.api
      .post("/api/users")
      .send({ username: "ada", password: "lovelace" })
      .expect(201)
      .expect("Content-Type", /json/);

    assert.equal(res.body.username, "ada");
    assert.ok(res.body.id);
    assert.equal(res.body.passwordHash, undefined);

    const stored = await ctx.User.findOne({ username: "ada" });
    assert.notEqual(stored.passwordHash, "lovelace");
  });

  it("rejects a duplicate username with 409", async () => {
    await ctx.api.post("/api/users").send({ username: "ada", password: "password-1" });
    const res = await ctx.api
      .post("/api/users")
      .send({ username: "ada", password: "password-2" })
      .expect(409);

    assert.equal(res.body.error, "username is already taken");
    assert.equal(await ctx.User.countDocuments({ username: "ada" }), 1);
  });

  for (const [why, body] of [
    ["a short password", { username: "ada", password: "short" }],
    ["a missing password", { username: "ada" }],
    ["a short username", { username: "ad", password: "long-enough" }],
    ["a username with spaces", { username: "ada l", password: "long-enough" }],
    ["a non-string username", { username: { $gt: "" }, password: "long-enough" }],
  ]) {
    it(`rejects ${why} with 400`, async () => {
      const res = await ctx.api.post("/api/users").send(body).expect(400);
      assert.ok(res.body.error);
      assert.equal(await ctx.User.countDocuments(), 0);
    });
  }

  it("no longer exposes a list of all users", async () => {
    await ctx.registerAndLogin("ada");
    await ctx.api.get("/api/users").expect(404);
  });
});

describe("POST /api/login", () => {
  it("returns a token for valid credentials", async () => {
    await ctx.api.post("/api/users").send({ username: "ada", password: "lovelace" });
    const res = await ctx.api
      .post("/api/login")
      .send({ username: "ada", password: "lovelace" })
      .expect(200);

    assert.equal(res.body.username, "ada");
    assert.match(res.body.token, /^[\w-]+\.[\w-]+\.[\w-]+$/);
  });

  it("returns the same 401 for a wrong password and an unknown user", async () => {
    await ctx.api.post("/api/users").send({ username: "ada", password: "lovelace" });
    const wrong = await ctx.api
      .post("/api/login")
      .send({ username: "ada", password: "nope" })
      .expect(401);
    const unknown = await ctx.api
      .post("/api/login")
      .send({ username: "nobody", password: "nope" })
      .expect(401);

    assert.deepEqual(wrong.body, unknown.body);
  });

  it("rejects a NoSQL-injection style login with 400", async () => {
    await ctx.api.post("/api/users").send({ username: "ada", password: "lovelace" });
    await ctx.api
      .post("/api/login")
      .send({ username: { $ne: null }, password: { $ne: null } })
      .expect(400);
  });

  it("answers malformed JSON with 400 instead of crashing", async () => {
    await ctx.api
      .post("/api/login")
      .set("Content-Type", "application/json")
      .send("{not json")
      .expect(400);
  });
});

describe("authentication on /api/applications", () => {
  it("returns 401 without a token on every route", async () => {
    const id = new mongoose.Types.ObjectId();
    await ctx.api.get("/api/applications").expect(401);
    await ctx.api.post("/api/applications").send(sample).expect(401);
    await ctx.api.put(`/api/applications/${id}`).send(sample).expect(401);
    await ctx.api.delete(`/api/applications/${id}`).expect(401);
  });

  it("returns 401 for a malformed token", async () => {
    await ctx.api
      .get("/api/applications")
      .set("Authorization", "Bearer not-a-jwt")
      .expect(401);
  });

  it("returns 401 for a token signed with a different secret", async () => {
    const token = await ctx.registerAndLogin("ada");
    const { id, username } = jwt.decode(token);
    const forged = jwt.sign({ id, username }, "attacker-secret");
    await ctx.api.get("/api/applications").set(bearer(forged)).expect(401);
  });

  it("returns 401 for an expired token", async () => {
    const token = await ctx.registerAndLogin("ada");
    const { id, username } = jwt.decode(token);
    const expired = jwt.sign({ id, username }, process.env.SECRET, {
      expiresIn: -10,
    });
    const res = await ctx.api
      .get("/api/applications")
      .set(bearer(expired))
      .expect(401);
    assert.equal(res.body.error, "token expired");
  });

  it("returns 401 for a valid token whose user was deleted", async () => {
    const token = await ctx.registerAndLogin("ada");
    await ctx.User.deleteMany({});
    await ctx.api.get("/api/applications").set(bearer(token)).expect(401);
  });
});

describe("/api/applications", () => {
  it("creates an application linked to the logged-in user", async () => {
    const token = await ctx.registerAndLogin("ada");
    const created = await createApp(token);

    assert.equal(created.title, sample.title);
    assert.ok(created.id);
    assert.equal(created._id, undefined);

    const user = await ctx.User.findOne({ username: "ada" });
    assert.deepEqual(user.applications.map(String), [created.id]);
  });

  it("ignores a client-supplied owner", async () => {
    const adaToken = await ctx.registerAndLogin("ada");
    await ctx.registerAndLogin("grace");
    const grace = await ctx.User.findOne({ username: "grace" });

    const created = await createApp(adaToken, { user: grace._id.toString() });
    const ada = await ctx.User.findOne({ username: "ada" });
    assert.equal(created.user, ada._id.toString());
  });

  it("rejects missing fields and unknown statuses with 400", async () => {
    const token = await ctx.registerAndLogin("ada");
    await ctx.api
      .post("/api/applications")
      .set(bearer(token))
      .send({ ...sample, title: "" })
      .expect(400);
    await ctx.api
      .post("/api/applications")
      .set(bearer(token))
      .send({ ...sample, status: "Ghosted" })
      .expect(400);
    assert.equal(await ctx.Application.countDocuments(), 0);
  });

  it("lists only the current user's applications", async () => {
    const adaToken = await ctx.registerAndLogin("ada");
    const graceToken = await ctx.registerAndLogin("grace");
    await createApp(adaToken);
    await createApp(graceToken, { title: "Compiler Engineer" });

    const res = await ctx.api
      .get("/api/applications")
      .set(bearer(adaToken))
      .expect(200);

    assert.deepEqual(res.body.map((a) => a.title), ["Frontend Engineer"]);
    assert.equal(JSON.stringify(res.body).includes("passwordHash"), false);
  });

  it("updates the owner's application", async () => {
    const token = await ctx.registerAndLogin("ada");
    const created = await createApp(token);

    const res = await ctx.api
      .put(`/api/applications/${created.id}`)
      .set(bearer(token))
      .send({ status: "Interview" })
      .expect(200);

    assert.equal(res.body.status, "Interview");
    assert.equal(res.body.title, sample.title);
  });

  it("rejects an update to an unknown status", async () => {
    const token = await ctx.registerAndLogin("ada");
    const created = await createApp(token);
    await ctx.api
      .put(`/api/applications/${created.id}`)
      .set(bearer(token))
      .send({ status: "Ghosted" })
      .expect(400);
  });

  it("deletes the owner's application and unlinks it from the user", async () => {
    const token = await ctx.registerAndLogin("ada");
    const created = await createApp(token);

    await ctx.api
      .delete(`/api/applications/${created.id}`)
      .set(bearer(token))
      .expect(204);

    assert.equal(await ctx.Application.countDocuments(), 0);
    const user = await ctx.User.findOne({ username: "ada" });
    assert.equal(user.applications.length, 0);
  });

  it("prevents one user from changing or deleting another user's application", async () => {
    const adaToken = await ctx.registerAndLogin("ada");
    const graceToken = await ctx.registerAndLogin("grace");
    const created = await createApp(adaToken);

    await ctx.api
      .put(`/api/applications/${created.id}`)
      .set(bearer(graceToken))
      .send({ status: "Rejected" })
      .expect(404);
    await ctx.api
      .delete(`/api/applications/${created.id}`)
      .set(bearer(graceToken))
      .expect(404);

    const stored = await ctx.Application.findById(created.id);
    assert.equal(stored.status, "Applied");
  });

  it("returns 404 for an application that does not exist", async () => {
    const token = await ctx.registerAndLogin("ada");
    await ctx.api
      .put(`/api/applications/${new mongoose.Types.ObjectId()}`)
      .set(bearer(token))
      .send(sample)
      .expect(404);
  });

  it("returns 400 for a malformed id", async () => {
    const token = await ctx.registerAndLogin("ada");
    await ctx.api
      .delete("/api/applications/not-an-id")
      .set(bearer(token))
      .expect(400);
  });
});

describe("hardening", () => {
  it("sends security headers and hides the framework", async () => {
    const res = await ctx.api.get("/api/applications");
    assert.equal(res.headers["x-powered-by"], undefined);
    assert.equal(res.headers["x-content-type-options"], "nosniff");
    assert.match(res.headers["content-security-policy"], /fonts\.googleapis\.com/);
  });

  it("rejects oversized request bodies with 413", async () => {
    await ctx.api
      .post("/api/login")
      .send({ username: "a".repeat(20_000), password: "x" })
      .expect(413);
  });

  it("answers unknown API routes with a JSON 404", async () => {
    const res = await ctx.api.get("/api/nope").expect(404);
    assert.equal(res.body.error, "unknown endpoint");
  });
});
