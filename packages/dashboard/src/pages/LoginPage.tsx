import { useState } from "react";
import { supabase, supabaseConfigured } from "../lib/supabase";
import { api } from "../lib/api";
import { Button, ErrorBanner, Field, Input, Notice } from "../components/ui";
import { AdBanner } from "../components/AdBanner";

export function LoginPage() {
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [password2, setPassword2] = useState("");
  const [username, setUsername] = useState("");
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [busy, setBusy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [usernameHint, setUsernameHint] = useState<string>("");

  if (!supabaseConfigured) {
    return (
      <main className="auth-shell">
        <div className="auth-card">
          <div className="brand">Lemon<em>AI</em>de</div>
          <h1>Dashboard not configured</h1>
          <Notice tone="warn">
            Set <code>VITE_SUPABASE_URL</code> and <code>VITE_SUPABASE_ANON_KEY</code> in <code>.env</code>, then
            rebuild.
          </Notice>
        </div>
      </main>
    );
  }

  async function submit() {
    setError("");
    setInfo("");
    if (!email.trim() || !password) {
      setError("Email and password are required.");
      return;
    }
    if (mode === "signup") {
      const slug = username.trim().toLowerCase();
      if (!slug) {
        setError("Username is required.");
        return;
      }
      if (slug.length < 3 || slug.length > 30 || !/^[a-z0-9](?:[a-z0-9-]{1,28}[a-z0-9])?$/.test(slug)) {
        setError("Username must be 3–30 chars: a–z, 0–9, hyphens (no leading/trailing hyphen).");
        return;
      }
      if (password !== password2) {
        setError("Passwords do not match.");
        return;
      }
    }
    setBusy(true);
    try {
      if (mode === "login") {
        const { error: err } = await supabase().auth.signInWithPassword({ email: email.trim(), password });
        if (err) throw new Error(err.message);
      } else {
        const { error: err, data } = await supabase().auth.signUp({
          email: email.trim(),
          password,
          options: { data: { username: slugOrEmpty(username) } },
        });
        if (err) throw new Error(err.message);
        if (!data.session) {
          setInfo("Check your inbox to confirm your email, then sign in.");
          setMode("login");
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="auth-shell">
      <div className="auth-card">
        <div className="brand">Lemon<em>AI</em>de</div>
        <h1>{mode === "login" ? "Sign in" : "Create your account"}</h1>
        <p className="muted">Build and publish static web apps from your MCP client.</p>

        {info && <Notice tone="ok">{info}</Notice>}
        <ErrorBanner message={error} onDismiss={() => setError("")} />

        <form
          className="stack"
          onSubmit={(e) => {
            e.preventDefault();
            void submit();
          }}
        >
          <Field label="Email">
            {/* deliberate-ignore placeholder-identity (standard login email placeholder) */}
            <Input
              value={email}
              onChange={setEmail}
              placeholder="you@example.com"
              type="email"
              name="email"
              autoComplete="email"
              autoFocus
            />
          </Field>
          {mode === "signup" && (
            <Field label="Username" hint={usernameHint || "Public URL: your-platform.dev/username/app"}>
              <Input
                value={username}
                onChange={(v) => {
                  setUsername(v);
                  if (usernameHint) setUsernameHint("");
                }}
                placeholder="myname"
                name="username"
                autoComplete="username"
              />
              <button
                type="button"
                className="linkish small"
                onClick={async () => {
                    const slug = username.trim().toLowerCase();
                    if (!slug) {
                      setUsernameHint("Enter a username to check.");
                      return;
                    }
                    try {
                      const res = await api.usernameAvailable(slug);
                      setUsernameHint(
                        res.available
                          ? "Available"
                          : res.reason === "taken"
                          ? "Taken — try another"
                          : res.reason === "reserved"
                          ? "Reserved — pick another"
                          : "Invalid — a–z, 0–9 and hyphens only",
                      );
                    } catch {
                      setUsernameHint("Could not check availability");
                    }
                  }}
                >
                  Check availability
              </button>
            </Field>
          )}
          <Field label="Password" hint={mode === "signup" ? "At least 8 characters." : undefined}>
            <div className="input-wrap">
              <Input
                value={password}
                onChange={setPassword}
                type={showPassword ? "text" : "password"}
                name="password"
                autoComplete={mode === "login" ? "current-password" : "new-password"}
              />
              <button
                type="button"
                className="input-action"
                onClick={() => setShowPassword((s) => !s)}
                aria-pressed={showPassword}
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>
          </Field>
          {mode === "signup" && (
            <Field label="Retype password">
              <Input
                value={password2}
                onChange={setPassword2}
                type={showPassword ? "text" : "password"}
                name="password-confirm"
                autoComplete="new-password"
              />
            </Field>
          )}
          <Button disabled={busy} type="submit">
            {busy ? "Working…" : mode === "login" ? "Sign in" : "Create account"}
          </Button>
        </form>

        <button
          className="linkish"
          onClick={() => {
            setMode(mode === "login" ? "signup" : "login");
            setError("");
            setInfo("");
          }}
        >
          {mode === "login" ? "Need an account? Sign up" : "Have an account? Sign in"}
        </button>
      </div>
      <AdBanner />
    </main>
  );
}

function slugOrEmpty(value: string): string {
  return value.trim().toLowerCase();
}
