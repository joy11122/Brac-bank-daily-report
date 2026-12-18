"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type DashboardData = {
  totalReports: number;
  todayReports: number;
  monthReports: number;
  recentReports: Array<{
    id: string;
    reportDate: string;
    serialNumber: number;
    memberGroupId: string;
  }>;
};

const cards = [
  { key: "todayReports", label: "Today's reports", description: "Records entered today" },
  { key: "monthReports", label: "This month's reports", description: "Records entered this month" },
  { key: "totalReports", label: "All reports", description: "Total saved records" }
] as const;

export default function Dashboard() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    fetch("/api/reports/stats")
      .then(async (response) => {
        const result = await response.json();
        if (!response.ok) throw new Error(result.error || "Unable to load dashboard.");
        if (active) setData(result.data as DashboardData);
      })
      .catch((reason: unknown) => {
        if (active) setError(reason instanceof Error ? reason.message : "Unable to load dashboard.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <main className="mx-auto min-h-screen max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-emerald-800">BRAC microfinance</p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">Daily Report Dashboard</h1>
          <p className="mt-2 text-sm text-slate-600">Overview of saved daily report records.</p>
        </div>
        <Link href="/daily-entry" className="rounded-lg bg-emerald-800 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-900">+ New daily report</Link>
      </header>

      <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((card) => (
          <article key={card.key} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-sm font-medium text-slate-600">{card.label}</p>
            <p className="mt-3 text-3xl font-bold tabular-nums text-slate-950">{loading ? "—" : data?.[card.key] ?? "—"}</p>
            <p className="mt-2 text-xs text-slate-500">{card.description}</p>
          </article>
        ))}
      </div>

      {error ? <div role="alert" className="mb-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">{error}</div> : null}

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-4 flex items-center justify-between gap-3">
          <div>
            <h2 className="font-semibold text-slate-950">Recent reports</h2>
            <p className="mt-1 text-xs text-slate-500">Latest five saved records</p>
          </div>
          <Link href="/reports" className="text-sm font-semibold text-emerald-800 hover:underline">View all reports</Link>
        </div>
        {loading ? <p className="py-8 text-center text-sm text-slate-500">Loading dashboard…</p> : !data?.recentReports.length ? (
          <p className="py-8 text-center text-sm text-slate-500">No reports saved yet. Create your first daily report.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[520px] text-left text-sm">
              <thead><tr className="border-b border-slate-200 text-xs text-slate-500"><th className="px-3 py-3 font-semibold">Report date</th><th className="px-3 py-3 font-semibold">Serial number</th><th className="px-3 py-3 font-semibold">Member / group ID</th></tr></thead>
              <tbody>{data.recentReports.map((report) => (
                <tr key={report.id} className="border-b border-slate-100 last:border-0">
                  <td className="px-3 py-3 tabular-nums">{new Date(report.reportDate).toLocaleDateString("en-GB")}</td>
                  <td className="px-3 py-3 tabular-nums">{report.serialNumber}</td>
                  <td className="px-3 py-3">{report.memberGroupId || "—"}</td>
                </tr>
              ))}</tbody>
            </table>
          </div>
        )}
      </section>

      <aside className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-900">
        Financial totals and cumulative calculations are intentionally not shown until the original report headings and calculation rules are confirmed.
      </aside>
    </main>
  );
}
