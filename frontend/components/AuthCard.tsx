"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "../lib/supabase/client";

type Tab = "signin" | "signup";

export default function AuthCard() {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSignIn(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!email || !password) { setError("Email and password are required."); return; }
    setLoading(true);
    const supabase = createClient();
    if (!supabase) { setError("Auth not available."); setLoading(false); return; }
    const { error: err } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);
    if (err) { setError(err.message); return; }
    router.replace("/projects");
  }

  async function handleSignUp(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!name || !email || !password) { setError("All fields are required."); return; }
    if (password.length < 6) { setError("Password must be at least 6 characters."); return; }
    setLoading(true);
    const supabase = createClient();
    if (!supabase) { setError("Auth not available."); setLoading(false); return; }
    const { error: err } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name: name } },
    });
    setLoading(false);
    if (err) { setError(err.message); return; }
    setError("Check your email for a confirmation link.");
  }

  const [resetSent, setResetSent] = useState(false);

  async function handleForgotPassword() {
    setError("");
    if (!email) { setError("Enter your email address first."); return; }
    setLoading(true);
    const supabase = createClient();
    if (!supabase) { setError("Auth not available."); setLoading(false); return; }
    const { error: err } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${location.origin}/login`,
    });
    setLoading(false);
    if (err) { setError(err.message); return; }
    setResetSent(true);
    setError("Check your email for a password reset link.");
  }

  const inputClass = "w-full rounded-md border border-slate-300 bg-white px-3 py-2.5 text-sm text-[#18211f] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-600/30 dark:border-slate-600 dark:bg-slate-700 dark:text-slate-100 dark:placeholder:text-slate-500";
  const btnClass = "w-full rounded-md bg-emerald-700 px-4 py-2.5 text-sm font-bold text-white hover:bg-emerald-800 disabled:opacity-50 dark:bg-emerald-600 dark:hover:bg-emerald-500";

  return (
    <div className="w-full max-w-md rounded-md border border-slate-300 bg-white p-8 shadow-sm dark:border-slate-600 dark:bg-slate-800">
      <div className="mb-6 flex border-b border-slate-200 dark:border-slate-600">
        <button onClick={() => { setTab("signin"); setError(""); setResetSent(false); }} className={`flex-1 pb-3 text-sm font-semibold transition-colors ${tab === "signin" ? "border-b-2 border-emerald-700 text-emerald-700 dark:border-emerald-500 dark:text-emerald-400" : "text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-300"}`}>Sign In</button>
        <button onClick={() => { setTab("signup"); setError(""); setResetSent(false); }} className={`flex-1 pb-3 text-sm font-semibold transition-colors ${tab === "signup" ? "border-b-2 border-emerald-700 text-emerald-700 dark:border-emerald-500 dark:text-emerald-400" : "text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-300"}`}>Create Account</button>
      </div>

      {error && (
        <div className={`mb-4 rounded-md border p-3 text-sm font-semibold ${error.includes("Check your email") ? "border-emerald-200 bg-emerald-50 text-emerald-800" : "border-red-200 bg-red-50 text-red-800 dark:border-red-800 dark:bg-red-900/30 dark:text-red-300"}`}>
          {error}
        </div>
      )}

      <form onSubmit={tab === "signin" ? handleSignIn : handleSignUp} className="grid gap-4">
        {tab === "signup" && (
          <input type="text" placeholder="Full name" value={name} onChange={(e) => setName(e.target.value)} className={inputClass} />
        )}
        <input type="email" placeholder="Email address" value={email} onChange={(e) => setEmail(e.target.value)} className={inputClass} autoComplete="email" />
        <input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} className={inputClass} autoComplete={tab === "signin" ? "current-password" : "new-password"} />
        <button type="submit" disabled={loading} className={btnClass}>
          {loading ? "Please wait..." : tab === "signin" ? "Sign In" : "Create Account"}
        </button>
        {tab === "signin" && !resetSent && (
          <button type="button" onClick={handleForgotPassword} disabled={loading}
            className="text-xs text-emerald-700 hover:text-emerald-800 dark:text-emerald-400 dark:hover:text-emerald-300 underline text-center">
            Forgot password?
          </button>
        )}
      </form>
    </div>
  );
}
