"use client";

import { FormEvent, useEffect, useState } from "react";
import LoadingSpinner from "@/components/LoadingSpinner";

type UserRow = { id: string; name: string; email: string; role: "ADMIN" | "OPERATOR"; active: boolean };

async function readApiResponse(response: Response) {
  const result = await response.json().catch(() => ({})) as { data?: unknown; error?: string };
  if (!response.ok) {
    if (response.status === 401) throw new Error("Your session expired. Sign in again and reopen User Management.");
    if (response.status === 403) throw new Error("This Gmail account does not have Administrator permission.");
    if (response.status >= 500) throw new Error(result.error || "Server/database error. Check MONGODB_URI and MongoDB Atlas Network Access.");
    throw new Error(result.error || "The request could not be completed.");
  }
  return result;
}

export default function AdminUserManager() {
  const [users, setUsers] = useState<UserRow[]>([]);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);

  async function load() {
    const response = await fetch("/api/admin/users", { cache: "no-store", credentials: "same-origin" });
    const result = await readApiResponse(response);
    setUsers((result.data ?? []) as UserRow[]);
  }

  useEffect(() => {
    let active = true;
    fetch("/api/admin/users", { cache: "no-store", credentials: "same-origin" })
      .then(readApiResponse)
      .then(result => { if (active) setUsers((result.data ?? []) as UserRow[]); })
      .catch(error => {
        if (active) setMessage(error instanceof Error ? error.message : "Unable to connect to User Management API.");
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    const form = event.currentTarget;
    const data = new FormData(form);
    try {
      const response = await fetch("/api/admin/users", {
        method: "POST",
        credentials: "same-origin",
        cache: "no-store",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: data.get("name"),
          email: data.get("email"),
          password: data.get("password"),
          role: data.get("role"),
        }),
      });
      await readApiResponse(response);
      form.reset();
      await load();
      setMessage("User created successfully.");
    } catch (error) {
      setMessage(error instanceof Error
        ? error.message
        : "Unable to connect to the server. Check your internet connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <h2 className="font-semibold">User management</h2>
      <p className="mt-1 text-sm text-slate-600">Create administrator and data-entry operator accounts. Each account's reports are private to that account.</p>
      <form onSubmit={submit} className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <input name="name" required minLength={2} maxLength={100} placeholder="Full name" className="rounded-lg border px-3 py-2 text-sm" />
        <input name="email" required type="email" placeholder="Email address" className="rounded-lg border px-3 py-2 text-sm" />
        <input name="password" required type="password" minLength={12} placeholder="Password (12+ chars)" className="rounded-lg border px-3 py-2 text-sm" />
        <select name="role" className="rounded-lg border px-3 py-2 text-sm"><option value="OPERATOR">Data entry operator</option><option value="ADMIN">Administrator</option></select>
        <button disabled={busy} className="inline-flex items-center justify-center rounded-lg bg-emerald-800 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">
          {busy ? <LoadingSpinner label="Creating user…" /> : "Create user"}
        </button>
      </form>
      {message ? <p role="status" className="mt-3 rounded-lg bg-slate-50 p-3 text-sm text-slate-700">{message}</p> : null}
      <div className="mt-5 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead><tr className="border-b text-xs text-slate-500"><th className="py-2">Name</th><th>Email</th><th>Role</th><th>Status</th></tr></thead>
          <tbody>
            {loading ? Array.from({ length: 3 }, (_, index) => <tr key={index}><td colSpan={4} className="py-2"><div className="skeleton h-8 w-full" /></td></tr>)
              : users.map(user => <tr key={user.id} className="border-b border-slate-100"><td className="py-3">{user.name}</td><td>{user.email}</td><td>{user.role === "ADMIN" ? "Administrator" : "Operator"}</td><td>{user.active ? "Active" : "Inactive"}</td></tr>)}
            {!loading && users.length === 0 ? <tr><td colSpan={4} className="py-6 text-center text-slate-500">No users found.</td></tr> : null}
          </tbody>
        </table>
      </div>
    </section>
  );
}
