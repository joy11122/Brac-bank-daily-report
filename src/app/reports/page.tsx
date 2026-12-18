import Link from "next/link";
import ReportTable from "@/components/ReportTable";
export default function ReportsPage(){return <main className="mx-auto max-w-7xl px-5 py-8"><Link href="/" className="text-sm font-semibold text-emerald-800">← Dashboard</Link><h1 className="mt-4 text-3xl font-bold">Saved reports</h1><p className="mb-7 mt-2 text-sm text-slate-600">Review, filter, export or print saved daily report records.</p><ReportTable/></main>}
