import Link from "next/link";
import {redirect} from "next/navigation";
import {auth} from "@/lib/auth";
import ReportForm from "@/components/ReportForm";
export default async function DailyEntryPage(){const session=await auth();if(!session?.user?.id)redirect("/login");return <main className="mx-auto max-w-6xl px-5 py-8"><Link href="/" className="text-sm font-semibold text-emerald-800">← Dashboard</Link><h1 className="mt-4 text-3xl font-bold">Daily report entry</h1><p className="mb-7 mt-2 text-sm text-slate-600">Enter a single row from the daily paper report. Numeric fields accept non-negative values.</p><ReportForm/></main>;}
