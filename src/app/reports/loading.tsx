export default function ReportsLoading() {
  return (
    <main className="mx-auto max-w-7xl animate-fade-in px-5 py-8" aria-label="Loading saved reports">
      <div className="skeleton h-4 w-28" />
      <div className="skeleton mt-5 h-9 w-56 max-w-full" />
      <div className="skeleton mt-3 h-4 w-96 max-w-full" />
      <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-5">
        <div className="flex flex-wrap items-end justify-between gap-4"><div><div className="skeleton h-4 w-28" /><div className="skeleton mt-2 h-10 w-44" /></div><div className="flex gap-2">{Array.from({ length: 3 }, (_, index) => <div key={index} className="skeleton h-10 w-28" />)}</div></div>
        <div className="mt-6 space-y-2">{Array.from({ length: 7 }, (_, index) => <div key={index} className="skeleton h-10 w-full" />)}</div>
      </section>
      <p className="sr-only">Loading report records…</p>
    </main>
  );
}
