import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { http, HttpResponse } from "msw";
import {
  afterAll,
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";
import App from "../../App";
import { setToken } from "../../Services/requests";
import { db, resetDb, seedApplication, server } from "./server";

// Tests the whole app. Only the backend is faked (with MSW).

beforeAll(() => server.listen({ onUnhandledFrame: "error" }));
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

beforeEach(() => {
  resetDb();
  localStorage.clear();
  setToken(null);
});

function renderApp(path = "/") {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  );
}

function column(name: string) {
  return screen.getByRole("region", { name });
}

// Waits for the column to appear (use right after logging in)
function findColumn(name: string) {
  return screen.findByRole("region", { name });
}

function signInAs(username: string) {
  localStorage.setItem(
    "user",
    JSON.stringify({ username, token: `token-${username}` }),
  );
}

describe("authentication", () => {
  it("sends a visitor without a session to the login page", async () => {
    renderApp("/");

    expect(
      await screen.findByRole("heading", { name: "Welcome back" }),
    ).toBeInTheDocument();
    expect(db.requests).toHaveLength(0);
  });

  it("logs in, stores the session and loads that user's board", async () => {
    seedApplication({
      title: "Frontend Engineer",
      company: "Northwind",
      location: "Remote",
      status: "Interview",
      date: "2025-03-01T00:00:00.000Z",
    });
    const user = userEvent.setup();
    renderApp("/login");

    await user.type(screen.getByLabelText("Username"), "ada");
    await user.type(screen.getByLabelText("Password"), "correct-horse");
    await user.click(screen.getByRole("button", { name: "Log in" }));

    const card = await within(await findColumn("Interview")).findByText(
      "Frontend Engineer",
    );
    expect(card).toBeInTheDocument();
    expect(JSON.parse(localStorage.getItem("user")!)).toMatchObject({
      username: "ada",
      token: "token-ada",
    });

    const fetch = db.requests.find(
      (r) => r.method === "GET" && r.path === "/api/applications",
    );
    expect(fetch?.auth).toBe("Bearer token-ada");
  });

  it("shows an error and stays on the login page when the password is wrong", async () => {
    const user = userEvent.setup();
    renderApp("/login");

    await user.type(screen.getByLabelText("Username"), "ada");
    await user.type(screen.getByLabelText("Password"), "nope");
    await user.click(screen.getByRole("button", { name: "Log in" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("don't match");
    expect(localStorage.getItem("user")).toBeNull();
    expect(
      screen.getByRole("heading", { name: "Welcome back" }),
    ).toBeInTheDocument();
  });

  it("registers a new account and lands on an empty board", async () => {
    const user = userEvent.setup();
    renderApp("/login");

    await user.click(screen.getByRole("tab", { name: "Sign up" }));
    await user.type(screen.getByLabelText("Username"), "grace");
    await user.type(screen.getByLabelText("Password"), "hopper-1906");
    await user.click(screen.getByRole("button", { name: "Create account" }));

    expect(
      await screen.findByRole("heading", { name: "grace's applications" }),
    ).toBeInTheDocument();
    expect(db.users.get("grace")).toBe("hopper-1906");
    // The board can show before the list request is sent, so wait for it
    await waitFor(() =>
      expect(db.requests.map((r) => `${r.method} ${r.path}`)).toEqual([
        "POST /api/users",
        "POST /api/login",
        "GET /api/applications",
      ]),
    );
    expect(screen.getAllByText("No applications here yet")).toHaveLength(5);
  });

  it("explains when a username is already taken", async () => {
    const user = userEvent.setup();
    renderApp("/login");

    await user.click(screen.getByRole("tab", { name: "Sign up" }));
    await user.type(screen.getByLabelText("Username"), "ada");
    await user.type(screen.getByLabelText("Password"), "whatever");
    await user.click(screen.getByRole("button", { name: "Create account" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "already taken",
    );
  });

  it("shows the server's reason when a password is too short", async () => {
    const user = userEvent.setup();
    renderApp("/login");

    await user.click(screen.getByRole("tab", { name: "Sign up" }));
    await user.type(screen.getByLabelText("Username"), "grace");
    await user.type(screen.getByLabelText("Password"), "short");
    await user.click(screen.getByRole("button", { name: "Create account" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Password must be 8–72 characters.",
    );
    expect(db.users.has("grace")).toBe(false);
  });

  it("tells the user to wait when login is rate limited", async () => {
    server.use(
      http.post("*/api/login", () =>
        HttpResponse.json({ error: "Too many attempts." }, { status: 429 }),
      ),
    );
    const user = userEvent.setup();
    renderApp("/login");

    await user.type(screen.getByLabelText("Username"), "ada");
    await user.type(screen.getByLabelText("Password"), "correct-horse");
    await user.click(screen.getByRole("button", { name: "Log in" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Wait a few minutes",
    );
  });

  it("logs out and returns to the login page", async () => {
    signInAs("ada");
    const user = userEvent.setup();
    renderApp("/");

    await screen.findByRole("heading", { name: "ada's applications" });
    await user.click(screen.getByRole("button", { name: "Account" }));
    await user.click(screen.getByRole("button", { name: "Log out" }));

    expect(
      await screen.findByRole("heading", { name: "Welcome back" }),
    ).toBeInTheDocument();
    expect(localStorage.getItem("user")).toBeNull();
  });

  it("clears an expired session when the API answers 401", async () => {
    signInAs("ada");
    server.use(
      http.get("*/api/applications", () =>
        HttpResponse.json({ error: "expired" }, { status: 401 }),
      ),
    );
    // Hide jsdom's redirect warning
    vi.spyOn(console, "error").mockImplementation(() => {});

    renderApp("/");

    await waitFor(() => expect(localStorage.getItem("user")).toBeNull());
  });
});

describe("application board", () => {
  beforeEach(() => {
    signInAs("ada");
    seedApplication({
      title: "Product Designer",
      company: "Globex",
      location: "Berlin",
      status: "Applied",
      date: "2025-02-10T00:00:00.000Z",
    });
    seedApplication({
      title: "Data Analyst",
      company: "Initech",
      location: "London",
      status: "Saved",
      date: "2025-02-12T00:00:00.000Z",
    });
  });

  it("restores the session and sorts applications into their stage columns", async () => {
    renderApp("/");

    expect(
      await within(column("Applied")).findByText("Product Designer"),
    ).toBeInTheDocument();
    expect(within(column("Saved")).getByText("Data Analyst")).toBeInTheDocument();
    expect(within(column("Applied")).queryByText("Data Analyst")).toBeNull();
    expect(screen.getByText("2 tracked across your pipeline.")).toBeInTheDocument();
  });

  it("adds an application through the drawer and shows it in the right column", async () => {
    const user = userEvent.setup();
    renderApp("/");
    await screen.findByText("Product Designer");

    await user.click(screen.getByRole("button", { name: /add application/i }));
    const drawer = screen.getByRole("dialog", { name: "Add application" });

    await user.type(within(drawer).getByLabelText(/Position Title/), "Staff Engineer");
    await user.type(within(drawer).getByLabelText(/Company Name/), "Umbrella");
    await user.type(within(drawer).getByLabelText(/Location/), "Remote");
    await user.selectOptions(within(drawer).getByLabelText(/Status/), "Offered");
    await user.type(within(drawer).getByLabelText(/Date/), "2025-04-01");
    await user.click(
      within(drawer).getByRole("button", { name: "Add application" }),
    );

    expect(
      await within(column("Offered")).findByText("Staff Engineer"),
    ).toBeInTheDocument();
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    const post = db.requests.find((r) => r.method === "POST" && r.path === "/api/applications");
    expect(post?.auth).toBe("Bearer token-ada");
    expect(post?.body).toMatchObject({
      title: "Staff Engineer",
      company: "Umbrella",
      location: "Remote",
      status: "Offered",
    });
    expect(db.applications).toHaveLength(3);
  });

  it("refuses to submit an incomplete application", async () => {
    const user = userEvent.setup();
    renderApp("/");
    await screen.findByText("Product Designer");

    await user.click(screen.getByRole("button", { name: /add application/i }));
    const drawer = screen.getByRole("dialog");
    await user.type(within(drawer).getByLabelText(/Position Title/), "Half done");
    await user.click(
      within(drawer).getByRole("button", { name: "Add application" }),
    );

    expect(within(drawer).getByRole("alert")).toHaveTextContent(
      "Fill in every field",
    );
    expect(db.requests.some((r) => r.method === "POST")).toBe(false);
  });

  it("keeps the drawer open with an error when saving fails", async () => {
    server.use(
      http.post("*/api/applications", () =>
        HttpResponse.json({ error: "boom" }, { status: 500 }),
      ),
    );
    const user = userEvent.setup();
    renderApp("/");
    await screen.findByText("Product Designer");

    await user.click(screen.getByRole("button", { name: /add application/i }));
    const drawer = screen.getByRole("dialog");
    await user.type(within(drawer).getByLabelText(/Position Title/), "X");
    await user.type(within(drawer).getByLabelText(/Company Name/), "Y");
    await user.type(within(drawer).getByLabelText(/Location/), "Z");
    await user.selectOptions(within(drawer).getByLabelText(/Status/), "Saved");
    await user.type(within(drawer).getByLabelText(/Date/), "2025-04-01");
    await user.click(
      within(drawer).getByRole("button", { name: "Add application" }),
    );

    expect(await within(drawer).findByRole("alert")).toHaveTextContent(
      "couldn't be saved",
    );
    expect(screen.getByRole("dialog")).toBeInTheDocument();
  });

  it("closes the drawer with Cancel without saving", async () => {
    const user = userEvent.setup();
    renderApp("/");
    await screen.findByText("Product Designer");

    await user.click(screen.getByRole("button", { name: /add application/i }));
    await user.click(screen.getByRole("button", { name: "Cancel" }));

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(db.requests.some((r) => r.method === "POST")).toBe(false);
  });

  it("deletes an application from the server and the board", async () => {
    const user = userEvent.setup();
    renderApp("/");
    await screen.findByText("Product Designer");

    await user.click(
      screen.getByRole("button", { name: "Options for Product Designer" }),
    );
    await user.click(screen.getByRole("button", { name: "Delete" }));

    await waitFor(() =>
      expect(screen.queryByText("Product Designer")).not.toBeInTheDocument(),
    );
    expect(db.applications.map((a) => a.title)).toEqual(["Data Analyst"]);
    const del = db.requests.find((r) => r.method === "DELETE");
    expect(del?.auth).toBe("Bearer token-ada");
  });

  it("hides a column and brings it back from board settings", async () => {
    const user = userEvent.setup();
    renderApp("/");
    await screen.findByText("Product Designer");

    await user.click(screen.getByRole("button", { name: "Hide Applied column" }));
    expect(screen.queryByRole("region", { name: "Applied" })).toBeNull();
    expect(screen.queryByText("Product Designer")).toBeNull();

    await user.click(screen.getByRole("button", { name: "Board settings" }));
    await user.click(screen.getByRole("button", { name: "Visible columns" }));
    const appliedToggle = screen.getByRole("checkbox", { name: "Applied" });
    expect(appliedToggle).not.toBeChecked();
    await user.click(appliedToggle);

    expect(
      within(column("Applied")).getByText("Product Designer"),
    ).toBeInTheDocument();
  });
});
