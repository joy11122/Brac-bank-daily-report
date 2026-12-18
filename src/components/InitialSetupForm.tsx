"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import LoadingSpinner from "@/components/LoadingSpinner";

export default function InitialSetupForm() {
  const router = useRouter();
  const [available, setAvailable] = useState<boolean | null>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [setupKey, setSetupKey] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;
    fetch("/api/setup", { cache: "no-store" })
      .then(async response => {
        if (!response.ok) throw new Error("Could not check setup status.");
        return response.json() as Promise<{ available: boolean }>;
      })
      .then(data => { if (active) setAvailable(data.available); })
      .catch(() => { if (active) setError("Could not check setup status. Please refresh and try again."); });
    return () => { active = false; };
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/setup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password, setupKey }),
      });
      const result = await response.json() as { error?: string };
      if (!response.ok) {
        setError(result.error ?? "Could not create administrator.");
        if (response.status === 409) setAvailable(false);
        return;
      }
      router.replace("/login?setup=success");
      router.refresh();
    } catch {
      setError("Unable to complete setup. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-10">
      <form onSubmit={submit} className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-7 shadow-sm sm:p-9">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-emerald-800">BRAC Microfinance</p>
        <h1 className="mt-2 text-2xl font-bold text-slate-900">Initial administrator setup</h1>
        <p className="mt-2 text-sm leading-6 text-slate-600">Create the first administrator account. This page closes permanently after setup.</p>
        {available === null ? (
          <div className="mt-6 text-sm text-slate-600"><LoadingSpinner label="Checking setup availability…" /></div>
        ) : !available ? (
          <div className="mt-6 rounded-xl bg-emerald-50 p-4 text-sm text-emerald-900">
            Initial setup is closed. Sign in with your administrator account.
            <a href="/login" className="mt-3 inline-block font-semibold underline">Go to sign in</a>
          </div>
        ) : (
          <>
            <label className="mt-6 block text-sm font-medium text-slate-700">Setup key
              <input required type="password" autoComplete="off" value={setupKey} onChange={event => setSetupKey(event.target.value)} className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2.5 outline-none focus:border-emerald-700 focus:ring-2 focus:ring-emerald-100" />
            </label>
            <label className="mt-4 block text-sm font-medium text-slate-700">Administrator name
              <input required minLength={2} maxLength={100} autoComplete="name" value={name} onChange={event => setName(event.target.value)} className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2.5 outline-none focus:border-emerald-700 focus:ring-2 focus:ring-emerald-100" />
            </label>
            <label className="mt-4 block text-sm font-medium text-slate-700">Email
              <input required type="email" autoComplete="email" value={email} onChange={event => setEmail(event.target.value)} className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2.5 outline-none focus:border-emerald-700 focus:ring-2 focus:ring-emerald-100" />
            </label>
            <label className="mt-4 block text-sm font-medium text-slate-700">Password
              <input required type="password" minLength={12} maxLength={200} autoComplete="new-password" value={password} onChange={event => setPassword(event.target.value)} className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2.5 outline-none focus:border-emerald-700 focus:ring-2 focus:ring-emerald-100" />
              <span className="mt-1 block text-xs text-slate-500">Use at least 12 characters.</span>
            </label>
            {error ? <p role="alert" className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p> : null}
            <button type="submit" disabled={busy} className="mt-6 w-full rounded-lg bg-emerald-800 px-4 py-3 font-semibold text-white transition hover:bg-emerald-900 disabled:cursor-not-allowed disabled:opacity-50">{busy ? <LoadingSpinner label="Creating administrator…" /> : "Create first administrator"}</button>
          </>
        )}
        {error && available === null ? <p role="alert" className="mt-4 text-sm text-red-700">{error}</p> : null}
      </form>
    </main>
  );
}
