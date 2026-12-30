
import { Link, useSearchParams } from "react-router-dom";
import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";
import { useTourFilterStore } from "../features/tours/stores/tour-filter.store";
import { usePublicTours } from "../features/tours/hooks/useTours";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useDebounce } from "../features/tours/hooks/useDebounce";
import type { PublicTour } from "../features/tours/types/tour.types";
import { usePublicDestinations } from "../features/destinations/hooks/useDestinations";

function formatPrice(tour: PublicTour) {
  if (tour.priceBasis === "CUSTOM_QUOTE" || tour.basePrice === null) return "Custom quote";
  return new Intl.NumberFormat("en-PH", { style: "currency", currency: tour.currency, maximumFractionDigits: 0 }).format(Number(tour.basePrice));
}

function ToursPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const destinationSlug = searchParams.get("destination") ?? undefined;
  const destinationsQuery = usePublicDestinations();
  const selectedDestination = destinationsQuery.data?.find((item) => item.slug === destinationSlug);
  const search = useTourFilterStore((state) => state.search);
  const page = useTourFilterStore((state) => state.page);
  const limit = useTourFilterStore((state) => state.limit);
  const setSearch = useTourFilterStore((state) => state.setSearch);
  const setPage = useTourFilterStore((state) => state.setPage);
  const debouncedSearch = useDebounce(search);

  const { data, isPending, isFetching, isError, error, refetch } = usePublicTours({
    search: debouncedSearch,
    page,
    limit,
    destination: destinationSlug,
  });

  const pagination = data?.pagination;

  return (
    <>
      <Navbar />

      <main className="mx-auto min-h-[60vh] max-w-7xl px-5 py-20 lg:px-8">
        <section>
          <p className="text-sm font-semibold uppercase tracking-wider text-teal-700">
            Explore Cebu
          </p>

          <h1 className="mt-3 text-4xl font-bold text-slate-900">
            {selectedDestination ? `Tours in ${selectedDestination.name}` : "Discover tours and experiences"}
          </h1>

          <p className="mt-4 text-slate-500">
            {selectedDestination ? [selectedDestination.city, selectedDestination.region, selectedDestination.country].filter(Boolean).join(", ") : "Find experiences for your next Cebu adventure."}
          </p>
          {destinationSlug && <button type="button" onClick={() => { setSearchParams({}); setPage(1); }} className="mt-3 text-sm font-semibold text-teal-700 underline">Clear destination filter</button>}
        </section>

        <section className="mt-10">
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search tours..."
            className="w-full max-w-md rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-teal-700 focus:ring-2 focus:ring-teal-100"
          />
        </section>

        <section className="mt-10">
          {isPending && <p role="status" className="py-8 text-slate-500">Loading tours...</p>}

          {isError && (
            <div className="rounded-xl border border-red-200 bg-red-50 p-5" role="alert">
              <p className="text-sm text-red-800">{error instanceof Error ? error.message : "Unable to load tours."}</p>
              <button type="button" onClick={() => void refetch()} className="mt-3 rounded-lg bg-red-700 px-4 py-2 text-sm font-semibold text-white">Try again</button>
            </div>
          )}

          {!isPending && !isError && data?.items.length === 0 && (
            <p className="text-slate-500">
              No tours found. Try another search.
            </p>
          )}

          {data?.items && data.items.length > 0 && (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {data.items.map((tour) => (
                <article
                  key={tour.id}
                  className="overflow-hidden rounded-2xl border border-slate-200"
                >
                  {tour.TourMedia[0] ? (
                    <img
                      src={tour.TourMedia[0].MediaAsset.secureUrl}
                      alt={`${tour.title} tour image`}
                      className="aspect-[4/3] w-full object-cover"
                    />
                  ) : <img src="/tour-fallback.svg" alt="" className="aspect-[4/3] w-full object-cover" />}
                  <div className="p-5">
                  <h2 className="text-lg font-bold text-slate-900">
                    {tour.title}
                  </h2>

                  <p className="mt-2 text-sm text-slate-500">
                    {tour.description || "Discover a memorable Cebu experience with LaagGo."}
                  </p>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-sm">
                    <p className="font-medium text-slate-600">{tour.durationDays} day(s)</p>
                    <p className="font-semibold text-teal-700">{formatPrice(tour)}</p>
                  </div>

                  <Link
                    to={`/tours/${tour.slug}`}
                    className="font-semibold text-teal-700 hover:text-teal-900"
                  >
                    View details →
                  </Link>
                  </div>
                </article>
              ))}
            </div>
          )}
          {pagination && pagination.totalPages > 1 && (
            <div className="mt-10 flex items-center justify-center gap-4">
              <button
                type="button"
                disabled={page <= 1 || isFetching}
                onClick={() => setPage(page - 1)}
                className="flex items-center gap-2 rounded-lg border px-4 py-2 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft size={18} />
                Previous
              </button>

              <span className="text-sm text-slate-600">
                Page {pagination.page} of {pagination.totalPages}
              </span>

              <button
                type="button"
                disabled={page >= pagination.totalPages || isFetching}
                onClick={() => setPage(page + 1)}
                className="flex items-center gap-2 rounded-lg border px-4 py-2 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next
                <ChevronRight size={18} />
              </button>
            </div>
          )}
        </section>

        <Link to="/" className="mt-10 inline-block font-semibold text-teal-700">
          Back to home
        </Link>
      </main>

      <Footer />
    </>
  );
}

export default ToursPage;
