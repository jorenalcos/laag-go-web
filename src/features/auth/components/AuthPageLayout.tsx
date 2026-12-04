import type { ReactNode } from "react";

interface AuthPageLayoutProps {
  children: ReactNode;
}

export default function AuthPageLayout({
  children,
}: AuthPageLayoutProps) {
  return (
    <main className="min-h-screen bg-slate-50 lg:grid lg:grid-cols-2">
      <section className="flex min-h-screen items-center justify-center px-6 py-12">
        <div className="w-full max-w-md">
          <div className="mb-10">
            <div className="mb-8 flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-teal-700 text-xl font-bold text-white">
                L
              </div>

              <div>
                <h1 className="text-xl font-bold tracking-tight text-slate-900">
                  LaagGo
                </h1>
                <p className="text-xs font-medium text-slate-500">
                  ADMINISTRATION
                </p>
              </div>
            </div>

            {children}
          </div>

          <p className="text-center text-xs text-slate-400">
            © {new Date().getFullYear()} LaagGo. All rights reserved.
          </p>
        </div>
      </section>

      <aside className="relative hidden overflow-hidden bg-teal-950 p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="absolute -right-32 -top-32 h-96 w-96 rounded-full border border-white/10" />
        <div className="absolute -bottom-40 -left-24 h-[30rem] w-[30rem] rounded-full border border-white/10" />

        <div className="relative z-10">
          <span className="rounded-full border border-white/20 px-4 py-2 text-xs font-medium tracking-wide text-teal-100">
            EVERY JOURNEY, CONNECTED.
          </span>
        </div>

        <div className="relative z-10 max-w-lg">
          <p className="mb-5 text-sm font-semibold uppercase tracking-[0.2em] text-teal-300">
            LaagGo Operations
          </p>

          <h2 className="text-4xl font-semibold leading-tight tracking-tight xl:text-5xl">
            Manage every journey from one place.
          </h2>

          <p className="mt-6 max-w-md text-base leading-7 text-teal-100/75">
            Manage inquiries, coordinate bookings, and keep your travel
            operations connected with LaagGo.
          </p>
        </div>

        <p className="relative z-10 text-sm text-teal-100/50">
          Your journeys. Your operations. One platform.
        </p>
      </aside>
    </main>
  );
}