"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, ArrowLeft, CheckCircle2, Loader2, LogOut } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { isStrongPassword } from "@/lib/validation";

type Props = { email: string; since: string; lists: number; tasks: number; done: number };

export default function Profile({ email, since, lists, tasks, done }: Props) {
  const router = useRouter();
  const [pw, setPw] = useState("");
  const [confirm, setConfirm] = useState("");
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const name = email.split("@")[0] || "You";

  async function changePassword(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    if (!pw || !confirm) return setMsg({ ok: false, text: "Please fill in both password fields." });
    if (!isStrongPassword(pw))
      return setMsg({ ok: false, text: "Password must be at least 8 characters and include a letter and a number." });
    if (pw !== confirm) return setMsg({ ok: false, text: "Passwords do not match." });
    setBusy(true);
    const { error } = await createClient().auth.updateUser({ password: pw });
    setBusy(false);
    if (error) return setMsg({ ok: false, text: error.message });
    setPw("");
    setConfirm("");
    setMsg({ ok: true, text: "Password updated." });
  }

  async function signOut() {
    await createClient().auth.signOut();
    router.replace("/login");
    router.refresh();
  }

  const input = "w-full rounded-lg border border-slate-300 px-3.5 py-2.5 focus:border-brand focus:outline-none focus:ring-2 focus:ring-fresh/40";

  return (
    <main className="min-h-screen p-4 md:p-8">
      <div className="mx-auto max-w-2xl space-y-5">
        <Link href="/dashboard" className="inline-flex items-center gap-2 font-medium text-brand hover:underline">
          <ArrowLeft className="h-4 w-4" /> Back to My Lists
        </Link>

        <section className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-6">
          <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-brand text-xl font-bold text-white">
            {name.slice(0, 2).toUpperCase()}
          </span>
          <div className="min-w-0">
            <h1 className="truncate text-2xl font-bold">My Profile</h1>
            <p className="truncate text-slate-600">{email}</p>
            <p className="text-sm text-slate-500">Member since {since}</p>
          </div>
        </section>

        <section className="grid grid-cols-3 gap-3 text-center">
          {[["Lists", lists], ["Tasks", tasks], ["Completed", done]].map(([label, n]) => (
            <div key={label} className="rounded-2xl border border-slate-200 bg-white p-4">
              <p className="text-3xl font-bold text-brand">{n}</p>
              <p className="text-sm text-slate-500">{label}</p>
            </div>
          ))}
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="text-lg font-bold">Change password</h2>
          <form onSubmit={changePassword} noValidate className="mt-4 space-y-3">
            <input type="password" autoComplete="new-password" value={pw} onChange={(e) => setPw(e.target.value)}
              placeholder="New password" aria-label="New password" className={input} />
            <input type="password" autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)}
              placeholder="Confirm new password" aria-label="Confirm new password" className={input} />
            <p className="text-sm text-slate-500">At least 8 characters, with a letter and a number.</p>
            {msg && (
              <p role={msg.ok ? "status" : "alert"}
                className={`flex items-start gap-2 rounded-lg px-3 py-2.5 text-sm ${msg.ok ? "bg-mint text-brand-dark" : "bg-red-50 text-red-700"}`}>
                {msg.ok ? <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" /> : <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />}
                {msg.text}
              </p>
            )}
            <button type="submit" disabled={busy}
              className="flex items-center gap-2 rounded-lg bg-brand px-5 py-2.5 font-semibold text-white hover:bg-brand-dark disabled:opacity-60">
              {busy && <Loader2 className="h-4 w-4 animate-spin" />} Update password
            </button>
          </form>
        </section>

        <button onClick={signOut}
          className="flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 font-medium hover:bg-slate-50">
          <LogOut className="h-4 w-4" /> Log Out
        </button>
      </div>
    </main>
  );
}
