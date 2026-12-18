"use client";
import { useMemo, useState } from "react";
import { FIELD_GROUPS, REPORT_FIELDS } from "@/lib/report-fields";
import LoadingSpinner from "@/components/LoadingSpinner";
export default function ReportForm() {
 const [date,setDate]=useState(new Date().toISOString().slice(0,10));
 const [serial,setSerial]=useState("");
 const [member,setMember]=useState("");
 const [values,setValues]=useState<Record<string,string>>({});
 const [message,setMessage]=useState("");
 const [busy,setBusy]=useState(false);
 const grouped=useMemo(()=>FIELD_GROUPS.map(group=>({group,fields:REPORT_FIELDS.filter(f=>f.group===group && !["reportDate","serialNumber","memberGroupId"].includes(f.key))})),[]);
 async function submit(e:React.FormEvent<HTMLFormElement>) {
  e.preventDefault(); setMessage(""); setBusy(true);
  try {
   const response=await fetch("/api/reports",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({reportDate:date,serialNumber:Number(serial),memberGroupId:member,values})});
   const result=await response.json();
   if(!response.ok) throw new Error(result.error || "Unable to save report.");
   setMessage("Report saved successfully."); setSerial(""); setMember(""); setValues({});
  } catch(error) { setMessage(error instanceof Error?error.message:"Unexpected error."); }
  finally { setBusy(false); }
 }
 return <form onSubmit={submit} className="space-y-6">
  <section className="grid gap-4 rounded-2xl border border-slate-200 bg-white p-5 sm:grid-cols-3">
   <label className="text-sm font-medium">Report date<input required type="date" value={date} onChange={e=>setDate(e.target.value)} className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2"/></label>
   <label className="text-sm font-medium">Serial number<input required min="1" step="1" type="number" value={serial} onChange={e=>setSerial(e.target.value)} className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2"/></label>
   <label className="text-sm font-medium">Member / Group ID *<input required value={member} onChange={e=>setMember(e.target.value)} className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2" placeholder="Enter ID"/></label>
  </section>
  {grouped.map(({group,fields})=><section key={group} className="rounded-2xl border border-slate-200 bg-white p-5">
   <h2 className="mb-4 font-semibold text-slate-900">{group}</h2>
   <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
    {fields.map(field=><label key={field.key} className="text-sm font-medium text-slate-700">{field.label}{["previousDueCumulative","cumulativeAmount","cumulativeCount"].includes(field.key)?" (Auto)":""}{field.unit?<span className="ml-1 text-xs text-slate-400">({field.unit})</span>:null}
     <input type={field.kind==="number"?"number":"text"} min={field.kind==="number"?"0":undefined} step={field.kind==="number"?"any":undefined} value={values[field.key]??""} disabled={["previousDueCumulative","cumulativeAmount","cumulativeCount"].includes(field.key)} onChange={e=>setValues(prev=>({...prev,[field.key]:e.target.value}))} className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2 font-normal outline-none focus:border-emerald-700 focus:ring-2 focus:ring-emerald-100"/>
    </label>)}
   </div>
  </section>)}
  {message?<p role="status" className="rounded-lg bg-slate-100 p-3 text-sm">{message}</p>:null}
  <button disabled={busy} className="rounded-xl bg-emerald-800 px-6 py-3 font-semibold text-white hover:bg-emerald-900 disabled:opacity-50">{busy?<LoadingSpinner label="Saving report…" />:"Save daily report"}</button>
 </form>;
}
