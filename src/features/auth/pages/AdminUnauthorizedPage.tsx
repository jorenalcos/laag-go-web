import { Link } from "react-router-dom";

export default function AdminUnauthorizedPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-5 py-12">
      <section className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        <p className="text-sm font-semibold uppercase tracking-wide text-teal-700">Access denied</p>
        <h1 className="mt-3 text-2xl font-bold text-slate-900">You don’t have permission to view this page.</h1>
        <p className="mt-3 text-sm leading-6 text-slate-500">Your account is signed in, but it does not have the required permission.</p>
        <Link to="/" className="mt-6 inline-flex rounded-lg bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-teal-800">Return to LaagGo</Link>
      </section>
    </main>
  );
}
