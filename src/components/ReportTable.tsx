"use client";

import { useEffect, useMemo, useState } from "react";
import { REPORT_FIELDS } from "@/lib/report-fields";
import LoadingSpinner from "@/components/LoadingSpinner";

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
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [exporting, setExporting] = useState<"excel" | "pdf" | null>(null);

  useEffect(() => {
    let active = true;
    const query = date ? "?date=" + encodeURIComponent(date) : "";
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
      const refreshResponse = await fetch("/api/reports" + (date ? "?date=" + encodeURIComponent(date) : ""));
      const refreshResult = await refreshResponse.json();
      if (!refreshResponse.ok) throw new Error(refreshResult.error || "Report saved, but the refreshed list could not be loaded.");
      setRows(refreshResult.data as Row[]);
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
    setDeletingId(id);
    setError("");
    try {
      const response = await fetch("/api/reports/" + id, { method: "DELETE" });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Unable to delete report.");
      const refreshResponse = await fetch("/api/reports" + (date ? "?date=" + encodeURIComponent(date) : ""));
      const refreshResult = await refreshResponse.json();
      if (!refreshResponse.ok) throw new Error(refreshResult.error || "Report deleted, but the refreshed list could not be loaded.");
      setRows(refreshResult.data as Row[]);
      if (editingId === id) { setEditingId(null); setDraft(null); }
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Unable to delete report.");
    } finally {
      setDeletingId(null);
    }
  }

  const exportRows = () => rows.map(row => ({
    "Report date": row.reportDate.slice(0, 10),
    "Serial number": row.serialNumber,
    "Member / group ID": row.memberGroupId,
    ...Object.fromEntries(columns.map(field => [field.label, row.values[field.key] ?? ""]))
  }));

  async function exportExcel() {
    if (!rows.length || exporting) return;
    setExporting("excel"); setError("");
    try {
      const ExcelJS = await import("exceljs");
      const workbook = new ExcelJS.Workbook();
      workbook.creator = "BRAC Microfinance Daily Report";
      workbook.created = new Date();
      const sheet = workbook.addWorksheet("Daily reports", { views: [{ state: "frozen", ySplit: 1 }] });
      const records = exportRows();
      const headers = Object.keys(records[0]);
      sheet.addRow(headers);
      records.forEach(record => sheet.addRow(headers.map(header => record[header as keyof typeof record])));
      sheet.columns = headers.map(header => ({ width: Math.min(30, Math.max(14, header.length + 3)) }));
      sheet.autoFilter = { from: { row: 1, column: 1 }, to: { row: 1, column: headers.length } };
      sheet.getRow(1).font = { bold: true, color: { argb: "FFFFFFFF" } };
      sheet.getRow(1).fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF166534" } };
      sheet.getRow(1).alignment = { vertical: "middle", wrapText: true };
      sheet.getRow(1).height = 30;
      const buffer = await workbook.xlsx.writeBuffer();
      const blob = new Blob([new Uint8Array(buffer)], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a"); anchor.href = url;
      anchor.download = "brac-daily-report" + (date ? "-" + date : "") + ".xlsx";
      anchor.click(); URL.revokeObjectURL(url);
    } catch (reason) {
      setError(reason instanceof Error ? "Excel export failed: " + reason.message : "Excel export failed.");
    } finally { setExporting(null); }
  }

  async function exportPdf() {
    if (!rows.length || exporting) return;
    setExporting("pdf"); setError("");
    try {
      const [{ jsPDF }, autoTableModule] = await Promise.all([import("jspdf"), import("jspdf-autotable")]);
      const doc = new jsPDF({ orientation: "landscape", unit: "pt", format: "a3" });
      const headers = ["Date", "Serial", "Member / Group", ...columns.map(field => field.label)];
      const body = rows.map(row => [row.reportDate.slice(0, 10), String(row.serialNumber), row.memberGroupId || "", ...columns.map(field => String(row.values[field.key] ?? ""))]);
      doc.setFontSize(15); doc.text("BRAC Microfinance — Daily Report", 32, 30);
      doc.setFontSize(9); doc.text("Generated: " + new Date().toLocaleString() + (date ? " | Filter date: " + date : " | All loaded dates"), 32, 46);
      autoTableModule.default(doc, {
        head: [headers], body, startY: 58, theme: "grid",
        styles: { fontSize: 6, cellPadding: 3, overflow: "linebreak" },
        headStyles: { fillColor: [22, 101, 52], textColor: 255, fontStyle: "bold" },
        margin: { left: 24, right: 24, bottom: 30 },
        horizontalPageBreak: true, horizontalPageBreakRepeat: [0, 1, 2], showHead: "everyPage",
        didDrawPage: data => { doc.setFontSize(8); doc.text("Page " + data.pageNumber, doc.internal.pageSize.getWidth() - 70, doc.internal.pageSize.getHeight() - 12); }
      });
      doc.save("brac-daily-report" + (date ? "-" + date : "") + ".pdf");
    } catch (reason) {
      setError(reason instanceof Error ? "PDF export failed: " + reason.message : "PDF export failed.");
    } finally { setExporting(null); }
  }

  function exportCsv() {
    if (!rows.length) return;
    const records = exportRows();
    const headers = Object.keys(records[0]);
    const safeCell = (value: unknown) => {
      const text = String(value ?? "");
      const safe = /^[\t\r=+\-@]/.test(text) ? "'" + text : text;
      return '"' + safe.replace(/"/g, '""') + '"';
    };
    const lines = [headers.map(safeCell).join(","), ...records.map(record => headers.map(header => safeCell(record[header as keyof typeof record])).join(","))];
    const blob = new Blob(["\uFEFF" + lines.join("\n")], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob); const anchor = document.createElement("a");
    anchor.href = url; anchor.download = "brac-daily-report" + (date ? "-" + date : "") + ".csv";
    anchor.click(); URL.revokeObjectURL(url);
  }

  return <section className="rounded-2xl border border-slate-200 bg-white p-5">
    <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
      <label className="text-sm font-medium">Filter by date<input type="date" value={date} onChange={event => { setLoading(true); setDate(event.target.value); }} className="mt-1 block rounded-lg border border-slate-300 px-3 py-2" /></label>
      <div className="flex flex-wrap gap-2"><button onClick={exportExcel} disabled={!rows.length || exporting !== null} className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold disabled:opacity-40">{exporting === "excel" ? <LoadingSpinner label="Preparing Excel…" /> : "Export Excel"}</button><button onClick={exportPdf} disabled={!rows.length || exporting !== null} className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold disabled:opacity-40">{exporting === "pdf" ? <LoadingSpinner label="Preparing PDF…" /> : "Export PDF"}</button><button onClick={exportCsv} disabled={!rows.length || exporting !== null} className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold disabled:opacity-40">Export CSV</button></div>
    </div>
    {error ? <p role="alert" className="mb-3 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p> : null}
    {editingId && draft ? <form onSubmit={saveEdit} className="mb-5 space-y-4 rounded-xl border border-emerald-200 bg-emerald-50/40 p-4">
      <div className="flex items-center justify-between"><h3 className="font-semibold">Edit report</h3><button type="button" onClick={() => { setEditingId(null); setDraft(null); }} className="text-sm text-slate-600">Cancel</button></div>
      <div className="grid gap-3 sm:grid-cols-3">
        <label className="text-sm">Report date<input required type="date" value={draft.reportDate} onChange={event => setDraft({ ...draft, reportDate: event.target.value })} className="mt-1 w-full rounded-lg border p-2" /></label>
        <label className="text-sm">Serial number<input required min="1" step="1" type="number" value={draft.serialNumber} onChange={event => setDraft({ ...draft, serialNumber: event.target.value })} className="mt-1 w-full rounded-lg border p-2" /></label>
        <label className="text-sm">Member / Group ID *<input required value={draft.memberGroupId} onChange={event => setDraft({ ...draft, memberGroupId: event.target.value })} className="mt-1 w-full rounded-lg border p-2" /></label>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{columns.map(field => <label key={field.key} className="text-sm">{field.label}{["previousDueCumulative","cumulativeAmount","cumulativeCount"].includes(field.key) ? " (Auto)" : ""}<input disabled={["previousDueCumulative","cumulativeAmount","cumulativeCount"].includes(field.key)} type={field.kind === "number" ? "number" : "text"} min={field.kind === "number" ? "0" : undefined} step={field.kind === "number" ? "any" : undefined} value={draft.values[field.key] ?? ""} onChange={event => setDraft({ ...draft, values: { ...draft.values, [field.key]: event.target.value } })} className="mt-1 w-full rounded-lg border p-2" /></label>)}</div>
      <button disabled={saving} className="rounded-lg bg-emerald-800 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">{saving ? <LoadingSpinner label="Updating…" /> : "Save changes"}</button>
    </form> : null}
    {loading ? <div className="space-y-3 py-3" aria-label="Loading reports"><LoadingSpinner label="Loading reports" className="mb-2 text-xs text-slate-500" />{Array.from({ length: 5 }, (_, index) => <div key={index} className="skeleton h-10 w-full" />)}</div> : !rows.length ? <p className="py-8 text-center text-sm text-slate-500">No report records found.</p> :
      <div className="overflow-x-auto"><table className="w-full min-w-[1000px] border-collapse text-left text-xs"><thead><tr className="bg-slate-50">{["Date", "Serial", "Member / Group", ...columns.map(field => field.label), "Actions"].map(heading => <th key={heading} className="border border-slate-200 px-3 py-2 font-semibold">{heading}</th>)}</tr></thead><tbody>{rows.map(row => <tr key={row._id}>{[row.reportDate.slice(0, 10), row.serialNumber, row.memberGroupId, ...columns.map(field => row.values[field.key] ?? "")].map((value, index) => <td key={index} className="border border-slate-200 px-3 py-2">{String(value)}</td>)}<td className="whitespace-nowrap border border-slate-200 px-3 py-2"><button onClick={() => startEdit(row)} className="mr-3 font-semibold text-emerald-800">Edit</button><button onClick={() => remove(row._id)} disabled={deletingId !== null} className="font-semibold text-red-700 disabled:opacity-50">{deletingId === row._id ? <LoadingSpinner label="Deleting…" /> : "Delete"}</button></td></tr>)}</tbody></table></div>}
    <p className="mt-3 text-xs text-slate-500">Showing up to 500 records. Excel, PDF and CSV exports include the currently loaded rows.</p>
  </section>;
}
