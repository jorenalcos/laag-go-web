import { Link } from "react-router-dom";

import Footer from "../components/layout/Footer";
import Navbar from "../components/layout/Navbar";
import { useAuthStore } from "../features/auth/store/auth.store";

export default function TravelerAccountPage() {
  const user = useAuthStore((state) => state.user);

  return (
    <>
      <Navbar />
      <main className="mx-auto min-h-[60vh] max-w-4xl px-5 py-12 lg:px-8">
        <p className="text-sm font-semibold uppercase tracking-wider text-teal-700">
          Traveler account
        </p>
        <h1 className="mt-2 text-3xl font-bold text-slate-900">
          Welcome, {user?.name}
        </h1>
        <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="text-lg font-semibold text-slate-900">Profile</h2>
          <dl className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <dt className="text-sm text-slate-500">Full name</dt>
              <dd className="mt-1 font-medium text-slate-800">{user?.name}</dd>
            </div>
            <div>
              <dt className="text-sm text-slate-500">Email address</dt>
              <dd className="mt-1 font-medium text-slate-800">{user?.email}</dd>
            </div>
          </dl>
          <Link
            to="/tours"
            className="mt-6 inline-flex rounded-lg bg-teal-700 px-5 py-3 text-sm font-semibold text-white hover:bg-teal-800"
          >
            Explore tours
          </Link>
        </section>
      </main>
      <Footer />
    </>
  );
}
