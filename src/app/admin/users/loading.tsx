export default function Loading() {
  return (
    <main className="mx-auto w-full max-w-7xl animate-fade-in px-4 py-8 sm:px-6 lg:px-8" aria-label="Loading page">
      <div className="mb-8 space-y-3">
        <div className="skeleton h-3 w-36" />
        <div className="skeleton h-9 w-64 max-w-full" />
        <div className="skeleton h-4 w-80 max-w-full" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 3 }, (_, index) => <div key={index} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><div className="skeleton h-4 w-32" /><div className="skeleton mt-4 h-9 w-20" /><div className="skeleton mt-3 h-3 w-40" /></div>)}
      </div>
      <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="skeleton h-5 w-40" />
        <div className="mt-5 space-y-3">{Array.from({ length: 4 }, (_, index) => <div key={index} className="skeleton h-10 w-full" />)}</div>
      </div>
      <p className="sr-only">Loading content…</p>
    </main>
  );
}
