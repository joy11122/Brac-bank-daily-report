"use client";
import { useEffect, useState } from "react";
import { REPORT_FIELDS } from "@/lib/report-fields";
type Row={_id:string;reportDate:string;serialNumber:number;memberGroupId:string;values:Record<string,string|number>};
export default function ReportTable(){
 const [rows,setRows]=useState<Row[]>([]); const [date,setDate]=useState(""); const [error,setError]=useState(""); const [loading,setLoading]=useState(true);
 useEffect(()=>{
  let active=true;
  const query=date?"?date="+encodeURIComponent(date):"";
  fetch("/api/reports"+query).then(async response=>{
   const data=await response.json();
   if(!response.ok) throw new Error(data.error || "Unable to load reports.");
   if(active) setRows(data.data as Row[]);
  }).catch(reason=>{if(active)setError(reason instanceof Error?reason.message:"Unable to load reports.")})
   .finally(()=>{if(active)setLoading(false)});
  return ()=>{active=false};
 },[date]);
 async function remove(id:string){if(!window.confirm("Delete this report record?"))return;const r=await fetch("/api/reports/"+id,{method:"DELETE"});const d=await r.json();if(!r.ok){setError(d.error);return}setRows(old=>old.filter(x=>x._id!==id))}
 const exportCsv=()=>{const cols=["reportDate","serialNumber","memberGroupId",...REPORT_FIELDS.filter(f=>!["reportDate","serialNumber","memberGroupId"].includes(f.key)).map(f=>f.key)];const lines=[cols.join(","),...rows.map(row=>cols.map(k=>{const v=k==="reportDate"?row.reportDate.slice(0,10):k==="serialNumber"?row.serialNumber:k==="memberGroupId"?row.memberGroupId:row.values[k]??"";return '"'+String(v).replace(/"/g,'""')+'"'}).join(","))];const blob=new Blob(["\uFEFF"+lines.join("\n")],{type:"text/csv;charset=utf-8"});const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download="brac-daily-report.csv";a.click();URL.revokeObjectURL(url)};
 return <section className="rounded-2xl border border-slate-200 bg-white p-5">
  <div className="mb-4 flex flex-wrap items-end justify-between gap-3"><label className="text-sm font-medium">Filter by date<input type="date" value={date} onChange={e=>{setLoading(true);setError("");setDate(e.target.value)}} className="mt-1 block rounded-lg border border-slate-300 px-3 py-2"/></label><div className="flex gap-2"><button onClick={exportCsv} disabled={!rows.length} className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold disabled:opacity-40">Export CSV</button><button onClick={()=>window.print()} className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold">Print / PDF</button></div></div>
  {error?<p role="alert" className="mb-3 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>:null}
  {loading?<p className="py-8 text-center text-sm text-slate-500">Loading reports…</p>:!rows.length?<p className="py-8 text-center text-sm text-slate-500">No report records found.</p>:
  <div className="overflow-x-auto"><table className="w-full min-w-[900px] border-collapse text-left text-xs"><thead><tr className="bg-slate-50">{["Date","Serial","Member / Group",...REPORT_FIELDS.filter(f=>!["reportDate","serialNumber","memberGroupId"].includes(f.key)).map(f=>f.label),"Action"].map(h=><th key={h} className="border border-slate-200 px-3 py-2 font-semibold">{h}</th>)}</tr></thead><tbody>{rows.map(row=><tr key={row._id}>{[row.reportDate.slice(0,10),row.serialNumber,row.memberGroupId,...REPORT_FIELDS.filter(f=>!["reportDate","serialNumber","memberGroupId"].includes(f.key)).map(f=>row.values[f.key]??"")].map((v,i)=><td key={i} className="border border-slate-200 px-3 py-2">{String(v)}</td>)}<td className="border border-slate-200 px-3 py-2"><button onClick={()=>remove(row._id)} className="font-semibold text-red-700">Delete</button></td></tr>)}</tbody></table></div>}
  <p className="mt-3 text-xs text-slate-500">Showing up to 500 records. Export includes the currently loaded rows.</p>
 </section>
}
