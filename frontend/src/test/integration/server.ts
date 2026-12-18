import { http, HttpResponse } from "msw";
import { setupServer } from "msw/node";

// Fake backend for the integration tests.

export type StoredApplication = {
  id: string;
  title: string;
  company: string;
  location: string;
  status: string;
  date: string;
};

type Db = {
  users: Map<string, string>; // username -> password
  applications: StoredApplication[];
  nextId: number;
  // Every request made, so tests can check them
  requests: { method: string; path: string; auth: string | null; body: unknown }[];
};

export const db: Db = {
  users: new Map(),
  applications: [],
  nextId: 1,
  requests: [],
};

export function resetDb() {
  db.users = new Map([["ada", "correct-horse"]]);
  db.applications = [];
  db.nextId = 1;
  db.requests = [];
}

export function seedApplication(app: Omit<StoredApplication, "id">) {
  const stored = { ...app, id: `app-${db.nextId++}` };
  db.applications.push(stored);
  return stored;
}

const tokenFor = (username: string) => `token-${username}`;

function authorised(request: Request) {
  return request.headers.get("authorization")?.startsWith("Bearer token-") ?? false;
}

async function record(request: Request) {
  const url = new URL(request.url);
  let body: unknown = null;
  if (request.method !== "GET" && request.method !== "DELETE") {
    body = await request.clone().json().catch(() => null);
  }
  db.requests.push({
    method: request.method,
    path: url.pathname,
    auth: request.headers.get("authorization"),
    body,
  });
}

export const handlers = [
  http.post("*/api/login", async ({ request }) => {
    await record(request);
    const { username, password } = (await request.json()) as {
      username: string;
      password: string;
    };
    if (db.users.get(username) !== password) {
      return HttpResponse.json(
        { error: "invalid username or password" },
        { status: 401 },
      );
    }
    return HttpResponse.json({ username, token: tokenFor(username) });
  }),

  http.post("*/api/users", async ({ request }) => {
    await record(request);
    const { username, password } = (await request.json()) as {
      username: string;
      password: string;
    };
    if (password.length < 8) {
      return HttpResponse.json(
        { error: "Password must be 8–72 characters." },
        { status: 400 },
      );
    }
    if (db.users.has(username)) {
      return HttpResponse.json(
        { error: "username is already taken" },
        { status: 409 },
      );
    }
    db.users.set(username, password);
    return HttpResponse.json({ username, id: `user-${username}` }, { status: 201 });
  }),

  http.get("*/api/applications", async ({ request }) => {
    await record(request);
    if (!authorised(request)) {
      return HttpResponse.json({ error: "token invalid" }, { status: 401 });
    }
    return HttpResponse.json(db.applications);
  }),

  http.post("*/api/applications", async ({ request }) => {
    await record(request);
    if (!authorised(request)) {
      return HttpResponse.json({ error: "token invalid" }, { status: 401 });
    }
    const body = (await request.json()) as Omit<StoredApplication, "id">;
    const stored = seedApplication(body);
    return HttpResponse.json(stored, { status: 201 });
  }),

  http.delete("*/api/applications/:id", async ({ request, params }) => {
    await record(request);
    if (!authorised(request)) {
      return HttpResponse.json({ error: "token missing" }, { status: 401 });
    }
    db.applications = db.applications.filter((a) => a.id !== params.id);
    return new HttpResponse(null, { status: 204 });
  }),
];

export const server = setupServer(...handlers);
