
import { Link } from "react-router-dom";
import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";
import { useTourFilterStore } from "../features/tours/stores/tour-filter.store";
import { usePublicTours } from "../features/tours/hooks/useTours";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useDebounce } from "../features/tours/hooks/useDebounce";

function ToursPage() {
  const search = useTourFilterStore((state) => state.search);
  const page = useTourFilterStore((state) => state.page);
  const limit = useTourFilterStore((state) => state.limit);
  const setSearch = useTourFilterStore((state) => state.setSearch);
  const setPage = useTourFilterStore((state) => state.setPage);
  const debouncedSearch = useDebounce(search);

  const { data, isPending, isError, error } = usePublicTours({
    search: debouncedSearch,
    page,
    limit,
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
            Discover tours and experiences
          </h1>

          <p className="mt-4 text-slate-500">
            Find experiences for your next Cebu adventure.
          </p>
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
          {isPending && <p>Loading tours...</p>}

          {isError && (
            <p className="text-red-600">
              {error instanceof Error
                ? error.message
                : "Unable to load tours."}
            </p>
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
                  ) : (
                    <div className="flex aspect-[4/3] items-center justify-center bg-gradient-to-br from-teal-800 to-teal-600 text-sm font-semibold text-teal-50">
                      Explore Cebu
                    </div>
                  )}
                  <div className="p-5">
                  <h2 className="text-lg font-bold text-slate-900">
                    {tour.title}
                  </h2>

                  <p className="mt-2 text-sm text-slate-500">
                    {tour.description}
                  </p>

                  <p className="mt-3 text-sm font-medium text-teal-700">
                    {tour.durationDays} day(s)
                  </p>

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
                disabled={page <= 1}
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
                disabled={page >= pagination.totalPages}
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
