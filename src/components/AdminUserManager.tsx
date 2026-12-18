"use client";

import { FormEvent, useEffect, useState } from "react";
import LoadingSpinner from "@/components/LoadingSpinner";

type UserRow = { id: string; name: string; email: string; role: "ADMIN" | "OPERATOR"; active: boolean };

export default function AdminUserManager() {
  const [users, setUsers] = useState<UserRow[]>([]);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);

  async function load() {
    const response = await fetch("/api/admin/users");
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || "Unable to load users.");
    setUsers(result.data as UserRow[]);
  }

  useEffect(() => {
    let active = true;
    fetch("/api/admin/users")
      .then(async response => {
        const result = await response.json();
        if (!response.ok) throw new Error(result.error || "Unable to load users.");
        if (active) setUsers(result.data as UserRow[]);
      })
      .catch(error => {
        if (active) setMessage(error instanceof Error ? error.message : "Unable to load users.");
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
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: data.get("name"), email: data.get("email"), password: data.get("password"), role: data.get("role") })
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Unable to create user.");
      form.reset();
      await load();
      setMessage("User created successfully.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Unable to create user.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <h2 className="font-semibold">User management</h2>
      <p className="mt-1 text-sm text-slate-600">Create administrator and data-entry operator accounts.</p>
      <form onSubmit={submit} className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <input name="name" required minLength={2} maxLength={100} placeholder="Full name" className="rounded-lg border px-3 py-2 text-sm" />
        <input name="email" required type="email" placeholder="Email address" className="rounded-lg border px-3 py-2 text-sm" />
        <input name="password" required type="password" minLength={12} placeholder="Password (12+ chars)" className="rounded-lg border px-3 py-2 text-sm" />
        <select name="role" className="rounded-lg border px-3 py-2 text-sm"><option value="OPERATOR">Data entry operator</option><option value="ADMIN">Administrator</option></select>
        <button disabled={busy} className="inline-flex items-center justify-center rounded-lg bg-emerald-800 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">
          {busy ? <LoadingSpinner label="Creating user…" /> : "Create user"}
        </button>
      </form>
      {message ? <p role="status" className="mt-3 text-sm">{message}</p> : null}
      <div className="mt-5 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead><tr className="border-b text-xs text-slate-500"><th className="py-2">Name</th><th>Email</th><th>Role</th><th>Status</th></tr></thead>
          <tbody>
            {loading ? Array.from({ length: 3 }, (_, index) => <tr key={index}><td colSpan={4} className="py-2"><div className="skeleton h-8 w-full" /></td></tr>)
              : users.map(user => <tr key={user.id} className="border-b border-slate-100"><td className="py-3">{user.name}</td><td>{user.email}</td><td>{user.role === "ADMIN" ? "Administrator" : "Operator"}</td><td>{user.active ? "Active" : "Inactive"}</td></tr>)}
          </tbody>
        </table>
      </div>
    </section>
  );
}
