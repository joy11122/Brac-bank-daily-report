export default function DailyEntryLoading() {
  return (
    <main className="mx-auto max-w-6xl animate-fade-in px-5 py-8" aria-label="Loading daily entry form">
      <div className="skeleton h-4 w-28" />
      <div className="skeleton mt-5 h-9 w-64 max-w-full" />
      <div className="skeleton mt-3 h-4 w-96 max-w-full" />
      <section className="mt-8 grid gap-4 rounded-2xl border border-slate-200 bg-white p-5 sm:grid-cols-3">
        {Array.from({ length: 3 }, (_, index) => <div key={index}><div className="skeleton h-4 w-28" /><div className="skeleton mt-3 h-10 w-full" /></div>)}
      </section>
      {Array.from({ length: 5 }, (_, group) => <section key={group} className="mt-6 rounded-2xl border border-slate-200 bg-white p-5"><div className="skeleton mb-5 h-5 w-40" /><div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{Array.from({ length: 6 }, (_, field) => <div key={field}><div className="skeleton h-4 w-28" /><div className="skeleton mt-2 h-10 w-full" /></div>)}</div></section>)}
      <p className="sr-only">Loading daily report fields…</p>
    </main>
  );
}
