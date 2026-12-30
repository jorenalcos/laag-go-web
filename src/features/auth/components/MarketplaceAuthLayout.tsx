import type { ReactNode } from "react";
import { Link } from "react-router-dom";

export default function MarketplaceAuthLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-5 py-12">
      <section className="w-full max-w-md rounded-2xl border border-slate-100 bg-white p-6 shadow-sm sm:p-8">
        <Link to="/" className="text-xl font-bold tracking-tight text-slate-900">
          Laag<span className="text-teal-700">Go</span>
        </Link>
        {children}
        <Link
          to="/"
          className="mt-7 block text-center text-sm font-medium text-slate-500 hover:text-teal-700"
        >
          Back to marketplace
        </Link>
      </section>
    </main>
  );
}
