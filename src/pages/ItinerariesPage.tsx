import { useState } from "react";
import { Link } from "react-router-dom";
import { ChevronLeft, ChevronRight, MapPin } from "lucide-react";

import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";
import { usePublicItineraries } from "../features/itineraries/hooks/useItineraries";
import { useDebounce } from "../features/tours/hooks/useDebounce";

function ItinerariesPage() {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const debouncedSearch = useDebounce(search);
  const { data, isPending, isFetching, isError, error, refetch } =
    usePublicItineraries({ page, limit: 12, search: debouncedSearch });

  return (
    <>
      <Navbar />
      <main className="mx-auto min-h-[60vh] max-w-7xl px-5 py-16 lg:px-8">
        <section>
          <p className="text-sm font-semibold uppercase tracking-wider text-teal-700">
            Plan your trip
          </p>
          <h1 className="mt-3 text-4xl font-bold text-slate-900">
            Travel itineraries
          </h1>
          <p className="mt-4 max-w-2xl text-slate-500">
            Explore published travel plans and get inspired for your next Cebu
            adventure.
          </p>
        </section>

        <section className="mt-8" aria-label="Search itineraries">
          <label htmlFor="itinerary-search" className="sr-only">
            Search itineraries
          </label>
          <input
            id="itinerary-search"
            type="search"
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(1);
            }}
            placeholder="Search itineraries..."
            className="w-full max-w-md rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-teal-700 focus:ring-2 focus:ring-teal-100"
          />
        </section>

        <section className="mt-8" aria-live="polite">
          {isPending && (
            <p role="status" className="py-8 text-slate-500">
              Loading itineraries...
            </p>
          )}

          {isError && (
            <div
              className="rounded-xl border border-red-200 bg-red-50 p-5"
              role="alert"
            >
              <p className="text-sm text-red-800">
                {error instanceof Error
                  ? error.message
                  : "Unable to load itineraries."}
              </p>
              <button
                type="button"
                onClick={() => void refetch()}
                className="mt-3 rounded-lg bg-red-700 px-4 py-2 text-sm font-semibold text-white"
              >
                Try again
              </button>
            </div>
          )}

          {!isPending && !isError && data?.items.length === 0 && (
            <p className="rounded-xl bg-slate-50 px-5 py-8 text-slate-600">
              No published itineraries found. Try another search.
            </p>
          )}

          {data?.items && data.items.length > 0 && (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {data.items.map((itinerary) => (
                <article
                  key={itinerary.id}
                  className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-md"
                >
                  <img
                    src={itinerary.coverImageUrl ?? "/tour-fallback.svg"}
                    alt={
                      itinerary.coverImageUrl
                        ? `${itinerary.name} cover`
                        : ""
                    }
                    className="aspect-[4/3] w-full object-cover"
                    loading="lazy"
                  />
                  <div className="p-5">
                    <div className="flex items-center justify-between gap-3">
                      <p className="text-sm font-medium text-slate-600">
                        {itinerary.durationDays} day
                        {itinerary.durationDays === 1 ? "" : "s"}
                      </p>
                      {itinerary.isFeatured && (
                        <span className="rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-800">
                          Featured
                        </span>
                      )}
                    </div>
                    <h2 className="mt-3 text-xl font-bold text-slate-900">
                      {itinerary.name}
                    </h2>
                    <p className="mt-2 line-clamp-3 min-h-[4.5rem] text-sm leading-6 text-slate-600">
                      {itinerary.description ||
                        "Explore this itinerary and plan your Cebu adventure."}
                    </p>
                    {itinerary.destinations.length > 0 && (
                      <p className="mt-4 flex items-start gap-2 text-sm text-slate-500">
                        <MapPin
                          size={17}
                          className="mt-0.5 shrink-0 text-teal-700"
                        />
                        <span>
                          {itinerary.destinations
                            .map((destination) => destination.name)
                            .join(", ")}
                        </span>
                      </p>
                    )}
                    {itinerary.tours.length > 0 && (
                      <p className="mt-2 text-sm text-slate-500">
                        {itinerary.tours.length} related published tour
                        {itinerary.tours.length === 1 ? "" : "s"}
                      </p>
                    )}
                    <Link
                      to={`/itineraries/${encodeURIComponent(itinerary.id)}`}
                      className="mt-5 inline-flex font-semibold text-teal-700 hover:text-teal-900"
                    >
                      View itinerary <span aria-hidden="true" className="ml-1">→</span>
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )}

          {data && data.pagination.totalPages > 1 && (
            <nav
              aria-label="Itinerary pages"
              className="mt-10 flex items-center justify-center gap-4"
            >
              <button
                type="button"
                disabled={page <= 1 || isFetching}
                onClick={() => setPage((currentPage) => currentPage - 1)}
                className="flex items-center gap-2 rounded-lg border px-4 py-2 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft size={18} />
                Previous
              </button>
              <span className="text-sm text-slate-600">
                Page {data.pagination.page} of {data.pagination.totalPages}
              </span>
              <button
                type="button"
                disabled={page >= data.pagination.totalPages || isFetching}
                onClick={() => setPage((currentPage) => currentPage + 1)}
                className="flex items-center gap-2 rounded-lg border px-4 py-2 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next
                <ChevronRight size={18} />
              </button>
            </nav>
          )}
        </section>
      </main>
      <Footer />
    </>
  );
}

export default ItinerariesPage;
