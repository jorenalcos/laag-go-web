
import { Link, useParams } from "react-router-dom";
import axios from "axios";
import {
  ArrowLeft,
  CalendarDays,
  Clock3,
  MapPin,
  Users,
} from "lucide-react";

import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";
import { usePublicTour } from "../features/tours/hooks/useTours";
import TourItinerary from "../features/tours/components/TourItinerary";
import PublicInquiryForm from "../features/inquiries/components/PublicInquiryForm";

function formatPrice(
  price: string | null,
  currency: string,
  priceBasis: string,
) {
  if (priceBasis === "CUSTOM_QUOTE" || price === null) {
    return "Custom quote";
  }

  return new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(Number(price));
}

function TourDetailsPage() {
  const { slug } = useParams<{ slug: string }>();

  const {
    data: tour,
    isLoading,
    isError,
    error,
    refetch,
  } = usePublicTour(slug ?? "");
  const unavailable = isError && axios.isAxiosError(error) && error.response?.status === 404;

  return (
    <>
      <Navbar />

      <main className="min-h-screen bg-white">
        <div className="mx-auto max-w-7xl px-5 py-10 lg:px-8">
          <Link
            to="/tours"
            className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 transition hover:text-teal-700"
          >
            <ArrowLeft size={18} />
            Back to tours
          </Link>

          {isLoading && (
            <div className="py-24 text-center">
              <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-teal-700" />
              <p className="mt-4 text-sm text-slate-500">
                Loading tour details...
              </p>
            </div>
          )}

          {isError && !unavailable && (
            <div className="mx-auto max-w-lg py-24 text-center">
              <h1 className="text-2xl font-bold text-slate-900">
                Unable to load this tour
              </h1>
              <p className="mt-3 text-slate-500">
                {error instanceof Error
                  ? error.message
                  : "Something went wrong. Please try again."}
              </p>
              <button
                type="button"
                onClick={() => refetch()}
                className="mt-6 rounded-lg bg-teal-700 px-5 py-3 font-semibold text-white transition hover:bg-teal-800"
              >
                Try again
              </button>
            </div>
          )}

          {unavailable && (
            <div className="py-24 text-center">
              <h1 className="text-2xl font-bold text-slate-900">Tour unavailable</h1>
              <p className="mt-3 text-slate-500">
                This tour may have been unpublished or is no longer available.
              </p>
              <Link
                to="/tours"
                className="mt-6 inline-block font-semibold text-teal-700"
              >
                Explore other tours
              </Link>
            </div>
          )}

          {!isLoading && !isError && tour && (
            <div className="mt-8">
              <div className="overflow-hidden rounded-3xl bg-slate-100">
                <div className="relative flex min-h-[280px] items-center justify-center bg-gradient-to-br from-teal-800 to-teal-600 px-6 py-16 text-center sm:min-h-[380px]">
                  <img src={tour.TourMedia[0]?.MediaAsset.secureUrl ?? "/tour-fallback.svg"} alt={tour.TourMedia[0] ? `${tour.title} tour` : "Cebu mountains and sea"} className="absolute inset-0 h-full w-full object-cover" />
                  <div className="absolute inset-0 bg-slate-950/45" />
                </div>
              </div>

              {tour.TourMedia.length > 1 && <section aria-label="Tour photo gallery" className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">{tour.TourMedia.slice(1).map((item, index) => <a key={item.id} href={item.MediaAsset.secureUrl} target="_blank" rel="noreferrer" aria-label={`View ${tour.title} photo ${index + 2}`}><img src={item.MediaAsset.secureUrl} alt={`${tour.title} photo ${index + 2}`} loading="lazy" className="aspect-[4/3] w-full rounded-xl object-cover" /></a>)}</section>}

              <h1 className="mt-8 text-3xl font-bold leading-tight text-slate-900 sm:text-4xl lg:text-5xl">
                {tour.title}
              </h1>

              <div className="mt-10 grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_360px]">
                {/* Main content */}
                <section className="min-w-0">
                  {/* Tour information */}
                  <div className="flex flex-wrap gap-6 border-b border-slate-200 pb-7">
                    <div className="flex items-center gap-2 text-sm text-slate-600">
                      <Clock3 size={19} className="text-teal-700" />
                      {tour.durationDays} day(s)
                    </div>

                    <div className="flex items-center gap-2 text-sm text-slate-600">
                      <Users size={19} className="text-teal-700" />
                      {tour.priceBasis === "PER_PERSON"
                        ? "Per person"
                        : tour.priceBasis === "PER_GROUP"
                          ? "Per group"
                          : "Custom quote"}
                    </div>

                    <div className="flex items-center gap-2 text-sm text-slate-600">
                      <MapPin size={19} className="text-teal-700" />
                      {tour.TourDestination.length > 0 ? (
                        <span className="flex flex-wrap gap-x-2 gap-y-1">
                          {tour.TourDestination.map(({ Destination }) => (
                            <Link
                              key={Destination.id}
                              to={`/tours?destination=${encodeURIComponent(Destination.slug)}`}
                              className="hover:text-teal-700 hover:underline"
                            >
                              {Destination.name}
                            </Link>
                          ))}
                        </span>
                      ) : (
                        "Cebu, Philippines"
                      )}
                    </div>
                  </div>

                  {/* About */}
                  <div className="mt-8">
                    <h2 className="text-2xl font-bold text-slate-900">
                      About this experience
                    </h2>

                    <p className="mt-4 whitespace-pre-line leading-8 text-slate-600">
                      {tour.description ||
                        "More information about this tour will be available soon."}
                    </p>
                  </div>

                  {/* Overview */}
                  <div className="mt-10 rounded-2xl bg-slate-50 p-6">
                    <h2 className="text-xl font-bold text-slate-900">
                      Tour overview
                    </h2>

                    <p className="mt-3 leading-7 text-slate-600">
                      This experience runs for {tour.durationDays} day(s).
                      Explore the activities and destinations included in this tour.
                    </p>

                    <div className="mt-5 grid gap-4 sm:grid-cols-2">
                      <div className="rounded-xl bg-white p-4">
                        <Clock3 size={20} className="text-teal-700" />
                        <p className="mt-2 text-sm font-semibold text-slate-900">
                          Duration
                        </p>
                        <p className="mt-1 text-sm text-slate-500">
                          {tour.durationDays} day(s)
                        </p>
                      </div>

                      <div className="rounded-xl bg-white p-4">
                        <Users size={20} className="text-teal-700" />
                        <p className="mt-2 text-sm font-semibold text-slate-900">
                          Pricing basis
                        </p>
                        <p className="mt-1 text-sm text-slate-500">
                          {tour.priceBasis.replaceAll("_", " ").toLowerCase()}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Itinerary */}
                  {tour.ItineraryTemplate && (
                    <div className="mt-12">
                      <TourItinerary
                        stops={tour.ItineraryTemplate.ItineraryTemplateStop}
                      />
                    </div>
                  )}
                </section>

                {/* Pricing sidebar */}
                <aside className="min-w-0">
                  <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:sticky lg:top-8">
                    <p className="text-sm text-slate-500">
                      {tour.priceBasis === "PER_PERSON"
                        ? "Starting price per person"
                        : tour.priceBasis === "PER_GROUP"
                          ? "Starting price per group"
                          : "Pricing"}
                    </p>

                    <p className="mt-2 text-3xl font-bold text-slate-900">
                      {formatPrice(
                        tour.basePrice,
                        tour.currency,
                        tour.priceBasis,
                      )}
                    </p>

                    <div className="my-6 border-t border-slate-200" />

                    <div className="space-y-4 text-sm text-slate-600">
                      <div className="flex items-center gap-3">
                        <CalendarDays size={18} className="text-teal-700" />
                        {tour.durationDays} day(s) experience
                      </div>

                      <div className="flex items-center gap-3">
                        <Users size={18} className="text-teal-700" />
                        {tour.priceBasis.replaceAll("_", " ").toLowerCase()}
                      </div>
                    </div>

                    <p className="mt-6 text-xs leading-5 text-slate-500">
                      Final arrangements and pricing details can be confirmed
                      through an inquiry.
                    </p>

                    <a
                      href="#inquiry-form"
                      className="mt-6 block w-full rounded-xl bg-teal-700 px-5 py-3 text-center font-semibold text-white transition hover:bg-teal-800 focus:outline-none focus:ring-2 focus:ring-teal-600 focus:ring-offset-2"
                    >
                      Send inquiry
                    </a>
                  </div>
                </aside>
              </div>

              <div className="mx-auto mt-10 max-w-2xl">
                <PublicInquiryForm tourId={tour.id} tourTitle={tour.title} />
              </div>

            </div>
          )}
        </div>
      </main>

      <Footer />
    </>
  );
}

export default TourDetailsPage;
