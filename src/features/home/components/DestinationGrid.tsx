
import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import DestinationCard, {
  type Destination,
} from "../../../components/tours/DestinationCard";
import { usePublicDestinations } from "../../destinations/hooks/useDestinations";

function DestinationGrid() {
  const query = usePublicDestinations();
  const destinations: Destination[] = (query.data ?? []).map((item) => ({
    name: item.name,
    location: [item.city, item.region, item.country].filter(Boolean).join(", "),
    image: item.CoverMedia?.secureUrl ?? "/tour-fallback.svg",
    tours: `${item.publishedTourCount ?? 0} ${(item.publishedTourCount ?? 0) === 1 ? "experience" : "experiences"}`,
    slug: item.slug,
  }));
  return (
    <section
      id="destinations"
      className="mx-auto max-w-7xl px-5 py-24 lg:px-8"
    >
      <div className="mb-10 flex flex-wrap items-end justify-between gap-5">
        <div>
          <p className="mb-3 text-sm font-bold tracking-wider text-teal-700 uppercase">
            Explore Cebu
          </p>

          <h2 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Popular destinations
          </h2>

          <p className="mt-3 text-slate-500">
            Find your next favorite place to visit.
          </p>
        </div>

        <Link
          to="/tours"
          className="inline-flex items-center gap-2 font-semibold text-teal-700 hover:text-teal-900"
        >
          View all destinations
          <ArrowRight size={18} />
        </Link>
      </div>

      {query.isPending ? <p role="status" className="rounded-xl bg-slate-50 p-8 text-center text-sm text-slate-500">Loading destinations…</p> : null}
      {query.isError ? <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-5 text-sm text-rose-800"><p>Unable to load destinations.</p><button type="button" onClick={() => void query.refetch()} className="mt-2 font-semibold underline">Try again</button></div> : null}
      {!query.isPending && !query.isError && destinations.length === 0 ? <p className="rounded-xl bg-slate-50 p-8 text-center text-sm text-slate-500">No destinations are available yet.</p> : null}
      {destinations.length > 0 && <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
        {destinations.map((destination) => (
          <DestinationCard
            key={destination.slug}
            destination={destination}
          />
        ))}
      </div>}
    </section>
  );
}

export default DestinationGrid;
