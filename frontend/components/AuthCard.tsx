"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "../lib/supabase/client";

type Tab = "signin" | "signup";

/* Baseline-ui skill: accessible form primitives, constraints */
const FORM_CONSTRAINTS = {
  minPasswordLength: 6,
  emailPattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
};

/* Fixing-accessibility skill: aria-label, focus management */
const AUTH_CARD_LABEL = "Authentication";

export default function AuthCard() {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [resetSent, setResetSent] = useState(false);

  async function handleSignIn(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!email || !password) {
      setError("Email and password are required.");
      return;
    }
    if (!FORM_CONSTRAINTS.emailPattern.test(email)) {
      setError("Please enter a valid email address.");
      return;
    }
    setLoading(true);
    const supabase = createClient();
    if (!supabase) {
      setError("Auth not available.");
      setLoading(false);
      return;
    }
    const { error: err } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);
    if (err) {
      setError(err.message);
      return;
    }
    router.replace("/projects");
  }

  async function handleSignUp(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!name || !email || !password) {
      setError("All fields are required.");
      return;
    }
    if (password.length < FORM_CONSTRAINTS.minPasswordLength) {
      setError(`Password must be at least ${FORM_CONSTRAINTS.minPasswordLength} characters.`);
      return;
    }
    if (!FORM_CONSTRAINTS.emailPattern.test(email)) {
      setError("Please enter a valid email address.");
      return;
    }
    setLoading(true);
    const supabase = createClient();
    if (!supabase) {
      setError("Auth not available.");
      setLoading(false);
      return;
    }
    const { error: err } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name: name } },
    });
    setLoading(false);
    if (err) {
      setError(err.message);
      return;
    }
    setError("Check your email for a confirmation link.");
  }

  async function handleForgotPassword() {
    setError("");
    if (!email) {
      setError("Enter your email address first.");
      return;
    }
    setLoading(true);
    const supabase = createClient();
    if (!supabase) {
      setError("Auth not available.");
      setLoading(false);
      return;
    }
    const { error: err } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${location.origin}/login`,
    });
    setLoading(false);
    if (err) {
      setError(err.message);
      return;
    }
    setResetSent(true);
    setError("Check your email for a password reset link.");
  }

  return (
    <div className="panel p-6 sm:p-8" aria-label={AUTH_CARD_LABEL}>
      <div className="mb-6 flex border-b border-hairline">
        <button
          type="button"
          onClick={() => {
            setTab("signin");
            setError("");
            setResetSent(false);
          }}
          className={`flex-1 pb-3 font-mono text-[10px] uppercase tracking-[0.16em] transition ${
            tab === "signin"
              ? "border-b-2 border-accent text-accent"
              : "text-ink3 hover:text-ink2"
          }`}
          aria-pressed={tab === "signin"}
        >
          Sign in
        </button>
        <button
          type="button"
          onClick={() => {
            setTab("signup");
            setError("");
            setResetSent(false);
          }}
          className={`flex-1 pb-3 font-mono text-[10px] uppercase tracking-[0.16em] transition ${
            tab === "signup"
              ? "border-b-2 border-accent text-accent"
              : "text-ink3 hover:text-ink2"
          }`}
          aria-pressed={tab === "signup"}
        >
          Create account
        </button>
      </div>

      {error && (
        <div
          className={`mb-5 rounded-lg border px-3.5 py-3 text-[12px] font-medium ${
            error.includes("Check your email")
              ? "border-ok bg-canvas2 text-ok"
              : "border-danger bg-canvas2 text-danger"
          }`}
          role="alert"
        >
          {error}
        </div>
      )}

      <form onSubmit={tab === "signin" ? handleSignIn : handleSignUp} className="grid gap-3.5">
        {tab === "signup" && (
          <label className="grid gap-1.5">
            <span className="kicker">Full name</span>
            <input
              type="text"
              placeholder="Ada Lovelace"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="input"
              autoComplete="name"
              aria-label="Full name"
            />
          </label>
        )}
        <label className="grid gap-1.5">
          <span className="kicker">Email address</span>
          <input
            type="email"
            placeholder="you@institution.edu"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="input"
            autoComplete="email"
            aria-label="Email address"
          />
        </label>
        <label className="grid gap-1.5">
          <span className="kicker">Password</span>
          <input
            type="password"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="input"
            autoComplete={tab === "signin" ? "current-password" : "new-password"}
            aria-label="Password"
          />
        </label>
        <button type="submit" disabled={loading} className="btn btn-primary mt-1 w-full !py-3">
          {loading ? "Please wait..." : tab === "signin" ? "Sign in to Synora" : "Create your account"}
        </button>
        {tab === "signin" && !resetSent && (
          <button
            type="button"
            onClick={handleForgotPassword}
            disabled={loading}
            className="mt-1 text-center font-mono text-[9px] uppercase tracking-[0.14em] text-ink3 underline-offset-4 transition hover:text-ink2 hover:underline"
            aria-label="Forgot password"
          >
            Forgot password?
          </button>
        )}
      </form>

      <p className="mt-5 border-t border-hairline-soft pt-4 font-mono text-[8px] uppercase leading-relaxed tracking-[0.14em] text-ink3">
        Secure sign-in · your research stays private
      </p>
    </div>
  );
}