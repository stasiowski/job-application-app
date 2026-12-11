// Uses a low limit to test the login rate limiter.
const { it } = require("node:test");
const assert = require("node:assert/strict");
const { setupApi } = require("./helper");

const ctx = setupApi({ AUTH_RATE_LIMIT: "3" });

it("blocks repeated login attempts with 429", async () => {
  const attempt = () =>
    ctx.api.post("/api/login").send({ username: "ada", password: "guess" });

  for (let i = 0; i < 3; i++) {
    assert.equal((await attempt()).status, 401);
  }
  const blocked = await attempt();
  assert.equal(blocked.status, 429);
  assert.match(blocked.body.error, /Too many attempts/);
});
