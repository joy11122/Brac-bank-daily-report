const overviewCards = [
  { label: "Reports today", value: "—", note: "Daily entries will appear here" },
  { label: "Total collection", value: "৳ —", note: "Awaiting report data" },
  { label: "New loans", value: "—", note: "Awaiting report data" },
  { label: "Active members", value: "—", note: "Awaiting report data" },
];

export default function HomePage() {
  return (
    <main className="min-h-screen">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-emerald-800">Microfinance reporting</p>
            <h1 className="mt-1 text-xl font-bold text-slate-900">Daily Report Workspace</h1>
          </div>
          <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">Foundation setup</span>
        </div>
      </header>

      <section className="mx-auto max-w-7xl px-5 py-10">
        <div className="mb-8 max-w-2xl">
          <h2 className="text-3xl font-bold tracking-tight text-slate-950">Your reporting overview</h2>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            A central workspace for entering daily figures, tracking cumulative performance,
            and reviewing branch reports. Live figures will appear after the report module is connected.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {overviewCards.map((card) => (
            <article key={card.label} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <p className="text-sm font-medium text-slate-500">{card.label}</p>
              <p className="mt-3 text-3xl font-bold text-slate-900">{card.value}</p>
              <p className="mt-2 text-xs text-slate-500">{card.note}</p>
            </article>
          ))}
        </div>

        <div className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-white p-7">
          <h3 className="text-lg font-semibold text-slate-900">Next: Daily report entry</h3>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
            The next phase will add the verified report columns as a structured form, validate
            each value, and save each reporting record to MongoDB.
          </p>
        </div>
      </section>
    </main>
  );
}
