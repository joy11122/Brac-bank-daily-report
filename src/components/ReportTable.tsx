"use client";

import { useEffect, useMemo, useState } from "react";
import { REPORT_FIELDS } from "@/lib/report-fields";

type Row = { _id: string; reportDate: string; serialNumber: number; memberGroupId: string; values: Record<string, string | number> };
type Draft = { reportDate: string; serialNumber: string; memberGroupId: string; values: Record<string, string> };

const editableFields = REPORT_FIELDS;

export default function ReportTable() {
  const [rows, setRows] = useState<Row[]>([]);
  const [date, setDate] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    const query = date ? "?date=" + encodeURIComponent(date) : "";
    setLoading(true);
    fetch("/api/reports" + query)
      .then(async response => {
        const result = await response.json();
        if (!response.ok) throw new Error(result.error || "Unable to load reports.");
        if (active) { setRows(result.data as Row[]); setError(""); }
      })
      .catch(reason => { if (active) setError(reason instanceof Error ? reason.message : "Unable to load reports."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [date]);

  const columns = useMemo(() => editableFields, []);

  function startEdit(row: Row) {
    setEditingId(row._id);
    setDraft({
      reportDate: row.reportDate.slice(0, 10),
      serialNumber: String(row.serialNumber),
      memberGroupId: row.memberGroupId || "",
      values: Object.fromEntries(columns.map(field => [field.key, String(row.values[field.key] ?? "")]))
    });
    setError("");
  }

  async function saveEdit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editingId || !draft) return;
    setSaving(true);
    setError("");
    try {
      const response = await fetch("/api/reports/" + editingId, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...draft, serialNumber: Number(draft.serialNumber), values: draft.values })
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Unable to update report.");
      const updated = result.data as Row;
      setRows(current => current.map(row => row._id === updated._id ? updated : row));
      setEditingId(null);
      setDraft(null);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Unable to update report.");
    } finally {
      setSaving(false);
    }
  }

  async function remove(id: string) {
    if (!window.confirm("Delete this report record? This cannot be undone.")) return;
    try {
      const response = await fetch("/api/reports/" + id, { method: "DELETE" });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Unable to delete report.");
      setRows(current => current.filter(row => row._id !== id));
      if (editingId === id) { setEditingId(null); setDraft(null); }
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Unable to delete report.");
    }
  }

  function exportCsv() {
    const keys = ["reportDate", "serialNumber", "memberGroupId", ...columns.map(field => field.key)];
    const safeCell = (value: unknown) => {
      const text = String(value ?? "");
      const protectedText = /^[=+@\\-\\t\\r]/.test(text) ? "'" + text : text;
      return '"' + protectedText.replace(/"/g, '""') + '"';
    };
    const lines = [keys.map(safeCell).join(","), ...rows.map(row => keys.map(key => safeCell(
      key === "reportDate" ? row.reportDate.slice(0, 10) :
      key === "serialNumber" ? row.serialNumber :
      key === "memberGroupId" ? row.memberGroupId : row.values[key]
    )).join(","))];
    const blob = new Blob(["\\uFEFF" + lines.join("\\n")], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "brac-daily-report.csv";
    anchor.click();
    URL.revokeObjectURL(url);
  }

  return <section className="rounded-2xl border border-slate-200 bg-white p-5">
    <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
      <label className="text-sm font-medium">Filter by date<input type="date" value={date} onChange={event => { setLoading(true); setDate(event.target.value); }} className="mt-1 block rounded-lg border border-slate-300 px-3 py-2" /></label>
      <div className="flex gap-2"><button onClick={exportCsv} disabled={!rows.length} className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold disabled:opacity-40">Export CSV</button><button onClick={() => window.print()} className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold">Print / PDF</button></div>
    </div>
    {error ? <p role="alert" className="mb-3 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p> : null}
    {editingId && draft ? <form onSubmit={saveEdit} className="mb-5 space-y-4 rounded-xl border border-emerald-200 bg-emerald-50/40 p-4">
      <div className="flex items-center justify-between"><h3 className="font-semibold">Edit report</h3><button type="button" onClick={() => { setEditingId(null); setDraft(null); }} className="text-sm text-slate-600">Cancel</button></div>
      <div className="grid gap-3 sm:grid-cols-3">
        <label className="text-sm">Report date<input required type="date" value={draft.reportDate} onChange={event => setDraft({ ...draft, reportDate: event.target.value })} className="mt-1 w-full rounded-lg border p-2" /></label>
        <label className="text-sm">Serial number<input required min="1" step="1" type="number" value={draft.serialNumber} onChange={event => setDraft({ ...draft, serialNumber: event.target.value })} className="mt-1 w-full rounded-lg border p-2" /></label>
        <label className="text-sm">Member / group ID<input value={draft.memberGroupId} onChange={event => setDraft({ ...draft, memberGroupId: event.target.value })} className="mt-1 w-full rounded-lg border p-2" /></label>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{columns.map(field => <label key={field.key} className="text-sm">{field.label}<input type={field.kind === "number" ? "number" : "text"} min={field.kind === "number" ? "0" : undefined} step={field.kind === "number" ? "any" : undefined} value={draft.values[field.key] ?? ""} onChange={event => setDraft({ ...draft, values: { ...draft.values, [field.key]: event.target.value } })} className="mt-1 w-full rounded-lg border p-2" /></label>)}</div>
      <button disabled={saving} className="rounded-lg bg-emerald-800 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">{saving ? "Updating…" : "Save changes"}</button>
    </form> : null}
    {loading ? <p className="py-8 text-center text-sm text-slate-500">Loading reports…</p> : !rows.length ? <p className="py-8 text-center text-sm text-slate-500">No report records found.</p> :
      <div className="overflow-x-auto"><table className="w-full min-w-[1000px] border-collapse text-left text-xs"><thead><tr className="bg-slate-50">{["Date", "Serial", "Member / Group", ...columns.map(field => field.label), "Actions"].map(heading => <th key={heading} className="border border-slate-200 px-3 py-2 font-semibold">{heading}</th>)}</tr></thead><tbody>{rows.map(row => <tr key={row._id}>{[row.reportDate.slice(0, 10), row.serialNumber, row.memberGroupId, ...columns.map(field => row.values[field.key] ?? "")].map((value, index) => <td key={index} className="border border-slate-200 px-3 py-2">{String(value)}</td>)}<td className="whitespace-nowrap border border-slate-200 px-3 py-2"><button onClick={() => startEdit(row)} className="mr-3 font-semibold text-emerald-800">Edit</button><button onClick={() => remove(row._id)} className="font-semibold text-red-700">Delete</button></td></tr>)}</tbody></table></div>}
    <p className="mt-3 text-xs text-slate-500">Showing up to 500 records. Export includes the currently loaded rows.</p>
  </section>;
}
