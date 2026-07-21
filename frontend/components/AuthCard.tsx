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

  async function handleGoogle() {
    setError("");
    const supabase = createClient();
    if (!supabase) { setError("Auth not available."); return; }
    await supabase.auth.signInWithOAuth({ provider: "google", options: { redirectTo: `${location.origin}/auth/callback` } });
  }

  const inputClass = "w-full rounded-md border border-slate-300 bg-white px-3 py-2.5 text-sm text-[#18211f] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-600/30 dark:border-slate-600 dark:bg-slate-700 dark:text-slate-100 dark:placeholder:text-slate-500";
  const btnClass = "w-full rounded-md bg-emerald-700 px-4 py-2.5 text-sm font-bold text-white hover:bg-emerald-800 disabled:opacity-50 dark:bg-emerald-600 dark:hover:bg-emerald-500";
  const googleBtnClass = "w-full flex items-center justify-center gap-2 rounded-md border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-700 dark:text-slate-300 dark:hover:bg-slate-600";

  return (
    <div className="w-full max-w-md rounded-md border border-slate-300 bg-white p-8 shadow-sm dark:border-slate-600 dark:bg-slate-800">
      <div className="mb-6 flex border-b border-slate-200 dark:border-slate-600">
        <button onClick={() => { setTab("signin"); setError(""); }} className={`flex-1 pb-3 text-sm font-semibold transition-colors ${tab === "signin" ? "border-b-2 border-emerald-700 text-emerald-700 dark:border-emerald-500 dark:text-emerald-400" : "text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-300"}`}>Sign In</button>
        <button onClick={() => { setTab("signup"); setError(""); }} className={`flex-1 pb-3 text-sm font-semibold transition-colors ${tab === "signup" ? "border-b-2 border-emerald-700 text-emerald-700 dark:border-emerald-500 dark:text-emerald-400" : "text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-300"}`}>Create Account</button>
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
      </form>

      <div className="my-4 flex items-center gap-3">
        <hr className="flex-1 border-slate-300 dark:border-slate-600" />
        <span className="text-xs text-slate-500 dark:text-slate-400">or</span>
        <hr className="flex-1 border-slate-300 dark:border-slate-600" />
      </div>

      <button onClick={handleGoogle} className={googleBtnClass} type="button">
        <svg className="h-4 w-4" viewBox="0 0 24 24"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg>
        Continue with Google
      </button>
    </div>
  );
}
