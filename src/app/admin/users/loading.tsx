export default function AdminUsersLoading() {
  return (
    <main className="mx-auto max-w-6xl animate-fade-in px-5 py-8" aria-label="Loading user administration">
      <div className="skeleton h-4 w-28" />
      <div className="skeleton mt-5 h-9 w-64 max-w-full" />
      <div className="skeleton mt-3 h-4 w-80 max-w-full" />
      <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-5">
        <div className="skeleton h-5 w-40" />
        <div className="skeleton mt-2 h-4 w-64 max-w-full" />
        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">{Array.from({ length: 5 }, (_, index) => <div key={index} className="skeleton h-10 w-full" />)}</div>
        <div className="mt-6 space-y-2">{Array.from({ length: 4 }, (_, index) => <div key={index} className="skeleton h-10 w-full" />)}</div>
      </section>
      <p className="sr-only">Loading user list…</p>
    </main>
  );
}
