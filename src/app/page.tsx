import Link from "next/link";

const cards = [
  { title: "Daily report entry", description: "Enter a daily report using the readable report fields.", href: "/daily-entry", action: "Create entry" },
  { title: "Saved reports", description: "Browse records, filter by date, edit entries, export CSV or print.", href: "/reports", action: "View reports" }
];

export default function HomePage() {
  return <main className="min-h-screen">
    <header className="border-b border-slate-200 bg-white"><div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4"><div><p className="text-xs font-semibold uppercase tracking-[0.18em] text-emerald-800">BRAC microfinance</p><h1 className="mt-1 text-xl font-bold text-slate-900">Daily Report Workspace</h1></div><span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800">Field headings to verify</span></div></header>
    <section className="mx-auto max-w-7xl px-5 py-10"><div className="mb-8 max-w-2xl"><h2 className="text-3xl font-bold tracking-tight text-slate-950">Daily reporting workspace</h2><p className="mt-2 text-sm leading-6 text-slate-600">Capture daily microfinance figures, save them in MongoDB, and export report data. Unreadable or ambiguous source columns have been excluded.</p></div>
      <div className="grid gap-5 md:grid-cols-2">{cards.map(card => <article key={card.href} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"><h3 className="text-lg font-semibold">{card.title}</h3><p className="mt-2 min-h-12 text-sm leading-6 text-slate-600">{card.description}</p><Link href={card.href} className="mt-5 inline-flex rounded-lg bg-emerald-800 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-900">{card.action} →</Link></article>)}</div>
      <aside className="mt-8 rounded-2xl border border-amber-200 bg-amber-50 p-5"><h3 className="font-semibold text-amber-950">Before entering real operational data</h3><p className="mt-2 text-sm leading-6 text-amber-900">The remaining headings are a working transcription and still need comparison with a clear source report. No cumulative or financial totals are calculated automatically. Configure MongoDB and authentication before using real member or financial data.</p></aside>
    </section>
  </main>;
}
