import axios from "axios";
import {
  ArrowLeft,
  Clock3,
  MapPin,
} from "lucide-react";
import { Link, useParams } from "react-router-dom";

import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";
import PublicInquiryForm from "../features/inquiries/components/PublicInquiryForm";
import { usePublicItinerary } from "../features/itineraries/hooks/useItineraries";
import type {
  PublicItineraryStop,
  PublicItineraryTour,
} from "../features/itineraries/types/itinerary.types";

function formatDuration(minutes: number | null) {
  if (minutes === null) return null;
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;
  if (hours === 0) return `${remainingMinutes} minutes`;
  if (remainingMinutes === 0) return `${hours} hours`;
  return `${hours}h ${remainingMinutes}m`;
}

function formatTourPrice(tour: PublicItineraryTour) {
  if (tour.priceBasis === "CUSTOM_QUOTE" || tour.basePrice === null) {
    return "Custom quote";
  }

  return new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: tour.currency,
    maximumFractionDigits: 0,
  }).format(Number(tour.basePrice));
}

function groupStops(stops: PublicItineraryStop[]) {
  return stops.reduce<Record<number, PublicItineraryStop[]>>((grouped, stop) => {
    (grouped[stop.dayNumber] ??= []).push(stop);
    return grouped;
  }, {});
}

function ItineraryDetailsPage() {
  const { id = "" } = useParams<{ id: string }>();
  const {
    data: itinerary,
    isLoading,
    isError,
    error,
    refetch,
  } = usePublicItinerary(id);
  const unavailable =
    isError && axios.isAxiosError(error) && error.response?.status === 404;
  const stopsByDay = itinerary ? groupStops(itinerary.stops) : {};
  const destinations = itinerary?.destinations ?? [];

  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-white">
        <div className="mx-auto max-w-7xl px-5 py-10 lg:px-8">
          <Link
            to="/itineraries"
            className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 transition hover:text-teal-700"
          >
            <ArrowLeft size={18} />
            Back to itineraries
          </Link>

          {isLoading && (
            <div className="py-24 text-center">
              <div
                className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-teal-700"
                role="status"
              />
              <p className="mt-4 text-sm text-slate-500">
                Loading itinerary...
              </p>
            </div>
          )}

          {isError && !unavailable && (
            <div className="mx-auto max-w-lg py-24 text-center" role="alert">
              <h1 className="text-2xl font-bold text-slate-900">
                Unable to load this itinerary
              </h1>
              <p className="mt-3 text-slate-500">
                {error instanceof Error
                  ? error.message
                  : "Something went wrong. Please try again."}
              </p>
              <button
                type="button"
                onClick={() => void refetch()}
                className="mt-6 rounded-lg bg-teal-700 px-5 py-3 font-semibold text-white transition hover:bg-teal-800"
              >
                Try again
              </button>
            </div>
          )}

          {unavailable && (
            <div className="py-24 text-center">
              <h1 className="text-2xl font-bold text-slate-900">
                Itinerary unavailable
              </h1>
              <p className="mt-3 text-slate-500">
                This itinerary may have been unpublished or is no longer
                available.
              </p>
              <Link
                to="/itineraries"
                className="mt-6 inline-block font-semibold text-teal-700"
              >
                Explore other itineraries
              </Link>
            </div>
          )}

          {!isLoading && !isError && itinerary && (
            <div className="mt-8">
              <section className="relative flex min-h-[280px] items-center justify-center overflow-hidden rounded-3xl bg-gradient-to-br from-teal-800 to-teal-600 px-6 py-16 text-center sm:min-h-[380px]">
                <img
                  src={itinerary.coverImageUrl ?? "/tour-fallback.svg"}
                  alt={itinerary.coverImageUrl ? `${itinerary.name} cover` : ""}
                  className="absolute inset-0 h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-slate-950/50" />
                <div className="relative max-w-3xl text-white">
                  <p className="text-sm font-semibold uppercase tracking-[0.2em] text-teal-100">
                    Travel itinerary
                  </p>
                  <h1 className="mt-4 text-3xl font-bold sm:text-5xl">
                    {itinerary.name}
                  </h1>
                  <p className="mt-4 text-teal-50">
                    {itinerary.description ||
                      "Explore the day-by-day plan and make this Cebu adventure your own."}
                  </p>
                  <p className="mt-5 inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-2 text-sm font-medium">
                    <Clock3 size={17} />
                    {itinerary.durationDays} day
                    {itinerary.durationDays === 1 ? "" : "s"}
                  </p>
                </div>
              </section>

              <div className="mt-10 grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_340px]">
                <div className="min-w-0">
                  <section>
                    <h2 className="text-2xl font-bold text-slate-900">
                      Itinerary overview
                    </h2>
                    <p className="mt-4 whitespace-pre-line leading-8 text-slate-600">
                      {itinerary.description ||
                        `A ${itinerary.durationDays}-day trip planned to help you discover Cebu.`}
                    </p>
                    <div className="mt-5 flex flex-wrap gap-3">
                      <span className="rounded-full bg-teal-50 px-4 py-2 text-sm font-semibold text-teal-800">
                        {itinerary.durationDays} day
                        {itinerary.durationDays === 1 ? "" : "s"}
                      </span>
                      {itinerary.tours.length > 0 && (
                        <span className="rounded-full bg-slate-100 px-4 py-2 text-sm font-medium text-slate-700">
                          {itinerary.tours.length} related tour
                          {itinerary.tours.length === 1 ? "" : "s"}
                        </span>
                      )}
                    </div>
                  </section>

                  {destinations.length > 0 && (
                    <section className="mt-10">
                      <h2 className="text-2xl font-bold text-slate-900">
                        Destinations
                      </h2>
                      <div className="mt-4 grid gap-4 sm:grid-cols-2">
                        {destinations.map((destination) => (
                          <article
                            key={destination.id}
                            className="flex gap-4 rounded-2xl border border-slate-200 p-4"
                          >
                            <img
                              src={
                                destination.coverImageUrl ??
                                "/tour-fallback.svg"
                              }
                              alt=""
                              className="h-20 w-24 shrink-0 rounded-xl object-cover"
                              loading="lazy"
                            />
                            <div>
                              <h3 className="font-semibold text-slate-900">
                                {destination.name}
                              </h3>
                              <p className="mt-1 text-sm text-slate-500">
                                {[
                                  destination.city,
                                  destination.region,
                                  destination.country,
                                ]
                                  .filter(Boolean)
                                  .join(", ")}
                              </p>
                            </div>
                          </article>
                        ))}
                      </div>
                    </section>
                  )}

                  <section className="mt-12">
                    <p className="text-sm font-bold uppercase tracking-wider text-teal-700">
                      Your experience
                    </p>
                    <h2 className="mt-2 text-2xl font-bold text-slate-900">
                      Day-by-day itinerary
                    </h2>
                    <div className="mt-6 space-y-5">
                      {Array.from(
                        { length: itinerary.durationDays },
                        (_, index) => index + 1,
                      ).map((day) => {
                        const dayStops = [...(stopsByDay[day] ?? [])].sort(
                          (first, second) =>
                            first.sortOrder - second.sortOrder,
                        );
                        return (
                          <article
                            key={day}
                            className="rounded-2xl border border-slate-200 p-5 sm:p-6"
                          >
                            <h3 className="text-lg font-bold text-slate-900">
                              Day {day}
                            </h3>
                            {dayStops.length > 0 ? (
                              <ol className="mt-5 space-y-6">
                                {dayStops.map((stop) => (
                                  <li
                                    key={stop.id}
                                    className="border-l-2 border-teal-200 pl-5"
                                  >
                                    <h4 className="font-semibold text-slate-900">
                                      {stop.name}
                                    </h4>
                                    {stop.description && (
                                      <p className="mt-2 text-sm leading-6 text-slate-600">
                                        {stop.description}
                                      </p>
                                    )}
                                    <div className="mt-3 flex flex-wrap gap-4 text-sm text-slate-500">
                                      {stop.location && (
                                        <span className="flex items-center gap-2">
                                          <MapPin
                                            size={16}
                                            className="text-teal-700"
                                          />
                                          {stop.location}
                                        </span>
                                      )}
                                      {stop.durationMinutes !== null && (
                                        <span className="flex items-center gap-2">
                                          <Clock3
                                            size={16}
                                            className="text-teal-700"
                                          />
                                          {formatDuration(
                                            stop.durationMinutes,
                                          )}
                                        </span>
                                      )}
                                    </div>
                                  </li>
                                ))}
                              </ol>
                            ) : (
                              <p className="mt-3 text-sm text-slate-500">
                                Activities for this day will be confirmed when
                                you plan your trip.
                              </p>
                            )}
                          </article>
                        );
                      })}
                    </div>
                  </section>

                  <section id="related-tours" className="mt-12 scroll-mt-8">
                    <div className="flex flex-wrap items-end justify-between gap-4">
                      <div>
                        <p className="text-sm font-bold uppercase tracking-wider text-teal-700">
                          Make it happen
                        </p>
                        <h2 className="mt-2 text-2xl font-bold text-slate-900">
                          Related tours
                        </h2>
                      </div>
                      <Link
                        to="/tours"
                        className="font-semibold text-teal-700 hover:text-teal-900"
                      >
                        Explore all tours
                      </Link>
                    </div>
                    {itinerary.tours.length > 0 ? (
                      <div className="mt-5 grid gap-5 sm:grid-cols-2">
                        {itinerary.tours.map((tour) => (
                          <article
                            key={tour.id}
                            className="overflow-hidden rounded-2xl border border-slate-200"
                          >
                            <img
                              src={tour.coverImageUrl ?? "/tour-fallback.svg"}
                              alt={tour.coverImageUrl ? `${tour.title} tour` : ""}
                              className="aspect-[4/3] w-full object-cover"
                              loading="lazy"
                            />
                            <div className="p-5">
                              <h3 className="text-lg font-bold text-slate-900">
                                {tour.title}
                              </h3>
                              <p className="mt-2 text-sm text-slate-500">
                                {tour.description ||
                                  `${tour.durationDays} day${tour.durationDays === 1 ? "" : "s"} experience`}
                              </p>
                              <div className="mt-4 flex flex-wrap justify-between gap-2 text-sm">
                                <span className="text-slate-600">
                                  {tour.durationDays} day
                                  {tour.durationDays === 1 ? "" : "s"}
                                </span>
                                <span className="font-semibold text-teal-700">
                                  {formatTourPrice(tour)}
                                </span>
                              </div>
                              <Link
                                to={`/tours/${encodeURIComponent(tour.slug)}`}
                                className="mt-4 inline-flex font-semibold text-teal-700 hover:text-teal-900"
                              >
                                View tour details
                                <span aria-hidden="true" className="ml-1">→</span>
                              </Link>
                            </div>
                          </article>
                        ))}
                      </div>
                    ) : (
                      <p className="mt-4 text-slate-500">
                        There are no published tours connected to this
                        itinerary yet. You can still send a custom inquiry
                        below.
                      </p>
                    )}
                  </section>

                  <section id="custom-inquiry" className="mt-12 scroll-mt-8">
                    <PublicInquiryForm
                      tourTitle={itinerary.name}
                      itinerary={{
                        templateId: itinerary.id,
                        name: itinerary.name,
                        durationDays: itinerary.durationDays,
                      }}
                    />
                  </section>
                </div>

                <aside className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:sticky lg:top-8">
                  <h2 className="text-lg font-bold text-slate-900">
                    Plan this trip
                  </h2>
                  <p className="mt-2 text-sm leading-6 text-slate-600">
                    Ask our team to help arrange this itinerary or tailor it to
                    your plans.
                  </p>
                  <a
                    href="#custom-inquiry"
                    className="mt-5 block rounded-xl bg-teal-700 px-5 py-3 text-center font-semibold text-white transition hover:bg-teal-800 focus:outline-none focus:ring-2 focus:ring-teal-600 focus:ring-offset-2"
                  >
                    Submit a custom inquiry
                  </a>
                  <a
                    href="#related-tours"
                    className="mt-3 block rounded-xl border border-teal-700 px-5 py-3 text-center font-semibold text-teal-800 transition hover:bg-teal-50"
                  >
                    Explore related tours
                  </a>
                </aside>
              </div>
            </div>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}

export default ItineraryDetailsPage;
