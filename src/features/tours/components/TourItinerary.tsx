
import { Clock3, MapPin } from "lucide-react";
import type { ItineraryTemplateStop } from "../types/tour.types";

interface TourItineraryProps {
  stops: ItineraryTemplateStop[];
}

function formatDuration(minutes: number | null) {
  if (!minutes) return null;

  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;

  if (hours === 0) return `${remainingMinutes} minutes`;

  if (remainingMinutes === 0) return `${hours} hours`;

  return `${hours}h ${remainingMinutes}m`;
}

function TourItinerary({ stops }: TourItineraryProps) {
  const groupedStops = stops.reduce<Record<number, ItineraryTemplateStop[]>>(
    (groups, stop) => {
      if (!groups[stop.dayNumber]) {
        groups[stop.dayNumber] = [];
      }

      groups[stop.dayNumber].push(stop);

      return groups;
    },
    {},
  );

  const days = Object.entries(groupedStops).sort(
    ([dayA], [dayB]) => Number(dayA) - Number(dayB),
  );

  if (days.length === 0) return null;

  return (
    <section className="mt-12">
      <div className="mb-8">
        <p className="text-sm font-bold uppercase tracking-wider text-teal-700">
          Your experience
        </p>

        <h2 className="mt-2 text-2xl font-bold text-slate-900">
          Tour itinerary
        </h2>

        <p className="mt-2 text-slate-500">
          Explore the activities and destinations included in this tour.
        </p>
      </div>

      <div className="space-y-6">
        {days.map(([day, dayStops]) => (
          <div
            key={day}
            className="rounded-2xl border border-slate-200 p-6"
          >
            <h3 className="text-lg font-bold text-slate-900">
              Day {day}
            </h3>

            <div className="mt-5 space-y-6">
              {[...dayStops]
                .sort((a, b) => a.sortOrder - b.sortOrder)
                .map((stop) => (
                  <div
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
                          <MapPin size={16} className="text-teal-700" />
                          {stop.location}
                        </span>
                      )}

                      {stop.durationMinutes && (
                        <span className="flex items-center gap-2">
                          <Clock3 size={16} className="text-teal-700" />
                          {formatDuration(stop.durationMinutes)}
                        </span>
                      )}
                    </div>
                  </div>
                ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export default TourItinerary;
