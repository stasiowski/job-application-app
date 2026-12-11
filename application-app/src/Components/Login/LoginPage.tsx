import { useEffect, useState } from "react";
import { login, register } from "../../Services/requests";
import { setToken } from "../../Services/requests";
import type { UserType } from "../../Types/UserType";
import { useNavigate } from "react-router-dom";
import { Briefcase } from "lucide-react";
import { isAxiosError } from "axios";

type LoginPageProps = {
  setUser: React.Dispatch<React.SetStateAction<UserType | null>>;
  user: UserType;
};

type Mode = "login" | "signup";

// Picks an error message to show the user.
function errorMessage(err: unknown, mode: Mode) {
  if (isAxiosError(err)) {
    const status = err.response?.status;
    const serverMessage = err.response?.data?.error;
    if (status === 429) {
      return "Too many attempts. Wait a few minutes and try again.";
    }
    if (mode === "login" && status === 401) {
      return "That username and password don't match. Check them and try again.";
    }
    if (status === 409) {
      return "That username is already taken. Pick another one.";
    }
    if (status === 400 && typeof serverMessage === "string") {
      return serverMessage;
    }
    if (!err.response) {
      return "Can't reach the server. Check your connection and try again.";
    }
  }
  return mode === "login"
    ? "That username and password don't match. Check them and try again."
    : "We couldn't create that account. Try again in a moment.";
}

// Example numbers for the chart on the left
const pipeline = [
  { stage: "Saved", count: 12, color: "var(--color-stage-saved)" },
  { stage: "Applied", count: 9, color: "var(--color-stage-applied)" },
  { stage: "Interview", count: 4, color: "var(--color-stage-interview)" },
  { stage: "Offered", count: 1, color: "var(--color-stage-offered)" },
];

const inputClass =
  "w-full rounded-lg border border-line bg-surface px-3.5 py-2.5 text-ink placeholder:text-ink-soft/70 transition-colors focus:border-iris-500 focus:outline-none focus:ring-4 focus:ring-iris-100";

export function LoginPage({ setUser, user }: LoginPageProps) {
  const [username, setUsername] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [mode, setMode] = useState<Mode>("login");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const navigate = useNavigate();

  useEffect(() => {
    if (user) {
      navigate("/");
    }
  });

  async function handleLogin(username: string, password: string) {
    const user = await login({ username, password });
    localStorage.setItem("user", JSON.stringify(user));
    setToken(user.token);
    setUser(user);
    navigate("/");
  }

  async function handleRegister(username: string, password: string) {
    await register({ username, password });
    await handleLogin(username, password);
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!username.trim() || !password) {
      setError("Enter a username and password.");
      return;
    }
    setError(null);
    setSubmitting(true);
    try {
      if (mode === "login") {
        await handleLogin(username, password);
      } else {
        await handleRegister(username, password);
      }
    } catch (err) {
      setError(errorMessage(err, mode));
    } finally {
      setSubmitting(false);
    }
  }

  function switchMode(next: Mode) {
    setMode(next);
    setError(null);
  }

  const max = Math.max(...pipeline.map((p) => p.count));

  return (
    <div className="grid min-h-screen bg-canvas text-ink lg:grid-cols-[1.1fr_1fr]">
      {/* Brand panel */}
      <aside className="relative hidden flex-col justify-between overflow-hidden bg-iris-900 p-12 text-white lg:flex">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-white/10 p-2">
            <Briefcase size={22} strokeWidth={1.75} />
          </div>
          <span className="font-display text-xl font-semibold">Job Tracker</span>
        </div>

        <div className="max-w-md">
          <h1 className="font-display text-5xl leading-[1.05] font-bold tracking-tight">
            Every application, from saved to signed.
          </h1>
          <p className="mt-5 text-lg leading-relaxed text-white/70">
            Keep your job search on one board and see where each application
            stands.
          </p>

          <div className="mt-10 flex flex-col gap-3" aria-hidden="true">
            {pipeline.map((p) => (
              <div key={p.stage} className="flex items-center gap-4">
                <span className="w-20 text-sm text-white/60">{p.stage}</span>
                <div className="h-3 flex-1 rounded-full bg-white/8">
                  <div
                    className="h-3 rounded-full"
                    style={{
                      width: `${(p.count / max) * 100}%`,
                      background: p.color,
                    }}
                  />
                </div>
                <span className="w-6 text-right text-sm tabular-nums text-white/80">
                  {p.count}
                </span>
              </div>
            ))}
          </div>
        </div>

        <span className="text-sm text-white/40">Your data stays in your account.</span>
      </aside>

      {/* Form panel */}
      <main className="flex items-center justify-center px-4 py-12 sm:px-8">
        <div className="w-full max-w-sm">
          <div className="mb-8 flex items-center gap-3 lg:hidden">
            <div className="rounded-xl bg-iris-600 p-2 text-white">
              <Briefcase size={20} strokeWidth={1.75} />
            </div>
            <span className="font-display text-xl font-semibold">Job Tracker</span>
          </div>

          <h2 className="font-display text-3xl font-bold tracking-tight">
            {mode === "login" ? "Welcome back" : "Create your account"}
          </h2>
          <p className="mt-2 text-ink-soft">
            {mode === "login"
              ? "Log in to see your application board."
              : "Pick a username and a password of at least 8 characters."}
          </p>

          <div
            role="tablist"
            aria-label="Account"
            className="mt-8 grid grid-cols-2 rounded-xl bg-sunken p-1 text-sm font-semibold"
          >
            {(["login", "signup"] as const).map((m) => (
              <button
                key={m}
                type="button"
                role="tab"
                aria-selected={mode === m}
                onClick={() => switchMode(m)}
                className={`cursor-pointer rounded-lg py-2 transition-colors ${
                  mode === m
                    ? "bg-surface text-ink shadow-sm"
                    : "text-ink-soft hover:text-ink"
                }`}
              >
                {m === "login" ? "Log in" : "Sign up"}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-4" noValidate>
            <label className="flex flex-col gap-1.5 text-sm font-medium">
              Username
              <input
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                type="text"
                autoComplete="username"
                placeholder="Username"
                className={inputClass}
              />
            </label>
            <label className="flex flex-col gap-1.5 text-sm font-medium">
              Password
              <input
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                type="password"
                autoComplete={mode === "login" ? "current-password" : "new-password"}
                placeholder="Password"
                className={inputClass}
              />
            </label>

            {error && (
              <p
                role="alert"
                className="rounded-lg bg-danger-soft px-3.5 py-2.5 text-sm text-danger"
              >
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="mt-2 cursor-pointer rounded-lg bg-iris-600 px-4 py-2.5 font-semibold text-white transition-colors hover:bg-iris-700 disabled:cursor-wait disabled:opacity-70"
            >
              {mode === "login" ? "Log in" : "Create account"}
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}
