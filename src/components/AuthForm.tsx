"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, CheckCircle2, Eye, EyeOff, Loader2, Lock, LogIn, Mail, UserPlus } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import Logo from "@/components/Logo";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function Field(props: {
  id: string; type: "email" | "password"; value: string; placeholder: string;
  autoComplete: string; onChange: (v: string) => void;
}) {
  const [show, setShow] = useState(false);
  const isPw = props.type === "password";
  return (
    <div className="relative">
      {isPw ? <Lock className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-navy" />
            : <Mail className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-navy" />}
      <input id={props.id} type={isPw && show ? "text" : props.type} value={props.value}
        autoComplete={props.autoComplete} placeholder={props.placeholder} aria-label={props.placeholder}
        onChange={(e) => props.onChange(e.target.value)}
        className="w-full rounded-xl border border-slate-300 bg-slate-50/60 py-3.5 pl-12 pr-12 text-navy placeholder:text-slate-500 focus:border-brand focus:bg-white focus:outline-none focus:ring-2 focus:ring-fresh/40" />
      {isPw && (
        <button type="button" onClick={() => setShow((s) => !s)} aria-label={show ? "Hide password" : "Show password"}
          className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-navy">
          {show ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
        </button>
      )}
    </div>
  );
}

function GoogleG() {
  return (
    <svg viewBox="0 0 48 48" className="h-5 w-5" aria-hidden="true">
      <path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9 3.6l6.7-6.7C35.6 2.4 30.2 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.8 6.1C12.3 13.5 17.7 9.5 24 9.5z" />
      <path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.5 5.8c4.4-4.1 7.1-10.1 7.1-17.5z" />
      <path fill="#FBBC05" d="M10.4 28.7c-.5-1.5-.8-3-.8-4.7s.3-3.2.8-4.7l-7.8-6.1C.9 16.4 0 20.1 0 24s.9 7.6 2.6 10.8l7.8-6.1z" />
      <path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.5-5.8c-2.1 1.4-4.9 2.3-8.4 2.3-6.3 0-11.7-4-13.6-9.8l-7.8 6.1C6.5 42.6 14.6 48 24 48z" />
    </svg>
  );
}

function Sprout() {
  return (
    <svg viewBox="0 0 90 70" className="absolute bottom-0 right-3 h-16 w-20" aria-hidden="true">
      <path d="M0 70c10-14 30-20 50-18 22 2 34 8 40 18z" fill="#5b3a24" />
      <path d="M45 56V30" stroke="#3a9a2a" strokeWidth="3" strokeLinecap="round" />
      <path d="M45 34C34 34 26 26 26 14c12 0 19 8 19 20z" fill="#65C91A" />
      <path d="M45 30c0-12 8-20 22-20 0 12-8 20-22 20z" fill="#087A3E" />
    </svg>
  );
}

export default function AuthForm({ mode, oauthError = false }: { mode: "login" | "signup"; oauthError?: boolean }) {
  const isSignup = mode === "signup";
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState(oauthError ? "Google sign-in didn't finish. Try again or use your email." : "");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);

  const rules = [
    { ok: password.length >= 8, label: "At least 8 characters" },
    { ok: /\d/.test(password), label: "Include a number" },
    { ok: /[A-Za-z]/.test(password), label: "Include a letter" },
  ];

  function validate(): string {
    if (!email.trim() || !password || (isSignup && !confirm)) return "Please fill in all fields.";
    if (!EMAIL_RE.test(email.trim())) return "Enter a valid email address.";
    if (isSignup) {
      if (!rules.every((r) => r.ok)) return "Password must be at least 8 characters and include a letter and a number.";
      if (password !== confirm) return "Passwords do not match.";
    }
    return "";
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setNotice("");
    const problem = validate();
    if (problem) return setError(problem);

    setBusy(true);
    const supabase = createClient();
    const cleanEmail = email.trim().toLowerCase();

    if (isSignup) {
      const { data, error } = await supabase.auth.signUp({ email: cleanEmail, password });
      setBusy(false);
      if (error) {
        const m = error.message.toLowerCase();
        if (m.includes("already")) return setError("An account with this email already exists. Log in instead.");
        if (m.includes("password")) return setError("That password is too weak. Use a longer, less common one.");
        return setError(error.message);
      }
      // With email confirmation on, an existing email returns a user with no identities.
      if (data.user && data.user.identities?.length === 0)
        return setError("An account with this email already exists. Log in instead.");
      if (data.session) {
        router.replace("/dashboard");
        router.refresh();
      } else {
        setNotice("Account created. Check your inbox and confirm your email, then log in.");
      }
      return;
    }

    const { error } = await supabase.auth.signInWithPassword({ email: cleanEmail, password });
    setBusy(false);
    if (error) {
      return setError(
        error.message.toLowerCase().includes("not confirmed")
          ? "Confirm your email first, then log in."
          : "Incorrect email or password."
      );
    }
    router.replace("/dashboard");
    router.refresh();
  }

  async function google() {
    setError("");
    const { error } = await createClient().auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${window.location.origin}/auth/callback` },
    });
    if (error) setError("Google sign-in isn't available right now. Use your email and password.");
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-gradient-to-br from-white via-slate-50 to-mint/70 px-4 py-10">
      <div className="pointer-events-none absolute -left-24 bottom-0 hidden h-56 w-[38rem] rounded-tr-[100%] bg-brand-dark md:block" aria-hidden="true" />
      <div className="pointer-events-none absolute -right-20 top-10 hidden h-72 w-56 rotate-12 rounded-[100%_0] bg-fresh/40 md:block" aria-hidden="true" />

      <div className="relative w-full max-w-md overflow-hidden rounded-3xl border border-slate-100 bg-white px-6 pb-28 pt-8 shadow-xl sm:px-10">
        <div className="pointer-events-none absolute -left-10 -top-10 h-32 w-24 rotate-[-20deg] rounded-[100%_0] bg-mint" aria-hidden="true" />
        <svg viewBox="0 0 400 80" preserveAspectRatio="none" className="pointer-events-none absolute bottom-0 left-0 h-20 w-full" aria-hidden="true">
          <path d="M0 40C70 10 150 55 230 32S350 18 400 34V80H0z" fill="#e1f3d2" />
        </svg>
        <Sprout />

        <div className="relative">
          <div className="flex flex-col items-center text-center">
            <div className="flex items-center gap-2">
              <Logo />
              <span className="text-4xl font-bold text-navy">Taskora</span>
            </div>
            <p className="text-sm font-medium text-brand">Stay organised. Get things done.</p>
            <h1 className="mt-6 text-3xl font-bold text-navy">{isSignup ? "Create Your Account" : "Welcome back!"}</h1>
            <p className="mt-1 text-slate-600">
              {isSignup ? "Join Taskora and start managing your tasks today." : "Log in to access your personal task lists."}
            </p>
          </div>

          <form onSubmit={onSubmit} noValidate className="mt-6 space-y-3.5">
            <Field id="email" type="email" value={email} onChange={setEmail} placeholder="Email address" autoComplete="email" />
            <Field id="password" type="password" value={password} onChange={setPassword}
              placeholder="Password" autoComplete={isSignup ? "new-password" : "current-password"} />
            {isSignup && (
              <>
                <Field id="confirm" type="password" value={confirm} onChange={setConfirm}
                  placeholder="Confirm Password" autoComplete="new-password" />
                <ul className="space-y-1 pt-1 text-sm text-navy">
                  {rules.map((r) => (
                    <li key={r.label} className="flex items-center gap-2">
                      <CheckCircle2 className={`h-5 w-5 ${r.ok ? "text-brand" : "text-slate-300"}`} /> {r.label}
                    </li>
                  ))}
                </ul>
              </>
            )}

            {error && (
              <p role="alert" className="flex items-start gap-2 rounded-lg bg-red-50 px-3 py-2.5 text-sm text-red-700">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" /> {error}
              </p>
            )}
            {notice && (
              <p role="status" className="flex items-start gap-2 rounded-lg bg-mint px-3 py-2.5 text-sm text-brand-dark">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" /> {notice}
              </p>
            )}

            <button type="submit" disabled={busy}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-brand py-3.5 text-lg font-semibold text-white hover:bg-brand-dark disabled:opacity-60">
              {busy ? <Loader2 className="h-5 w-5 animate-spin" /> : isSignup ? <UserPlus className="h-5 w-5" /> : <LogIn className="h-5 w-5" />}
              {isSignup ? "Sign Up" : "Log In"}
            </button>
          </form>

          <div className="my-4 flex items-center gap-3 text-xs font-medium text-slate-500">
            <span className="h-px flex-1 bg-slate-300" /> OR <span className="h-px flex-1 bg-slate-300" />
          </div>

          <button type="button" onClick={google}
            className="flex w-full items-center justify-center gap-3 rounded-full border border-slate-300 bg-white py-3 font-medium text-navy hover:bg-slate-50">
            <GoogleG /> Continue with Google
          </button>

          <p className="mt-5 text-center text-navy">
            {isSignup ? "Already have an account? " : "Don't have an account? "}
            <Link href={isSignup ? "/login" : "/signup"} className="font-semibold text-brand hover:underline">
              {isSignup ? "Log in" : "Sign up"}
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}
