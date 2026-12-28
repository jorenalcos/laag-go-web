import { useState } from "react";

import type { ItineraryTemplate } from "../../itineraries/types/itinerary.types";
import type { CreateTourInput, ManagedTourSummary, TourPriceBasis } from "../types/tour.types";

interface TourFormProps {
  tour?: ManagedTourSummary;
  itineraries?: ItineraryTemplate[];
  pending: boolean;
  errorMessage?: string;
  onCancel: () => void;
  onSubmit: (input: CreateTourInput) => void;
}

const fieldClass = "mt-1 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-800 outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-600/10";
const priceBasisOptions: { value: TourPriceBasis; label: string }[] = [
  { value: "CUSTOM_QUOTE", label: "Custom quote" },
  { value: "PER_PERSON", label: "Per person" },
  { value: "PER_GROUP", label: "Per group" },
];

export default function TourForm({ tour, itineraries, pending, errorMessage, onCancel, onSubmit }: TourFormProps) {
  const [title, setTitle] = useState(tour?.title ?? "");
  const [description, setDescription] = useState(tour?.description ?? "");
  const [duration, setDuration] = useState(String(tour?.durationDays ?? 1));
  const [currency, setCurrency] = useState(tour?.currency ?? "PHP");
  const [priceBasis, setPriceBasis] = useState<TourPriceBasis>(tour?.priceBasis ?? "CUSTOM_QUOTE");
  const [basePrice, setBasePrice] = useState(tour?.basePrice ?? "");
  const [itineraryId, setItineraryId] = useState(tour?.defaultItineraryTemplateId ?? "");
  const [validationError, setValidationError] = useState("");
  const durationDays = Number(duration);
  const compatibleItineraries = (itineraries ?? []).filter((item) => item.durationDays === durationDays);

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setValidationError("");
    const cleanTitle = title.trim();
    const cleanDescription = description.trim();
    const cleanCurrency = currency.trim().toUpperCase();
    const parsedDuration = Number(duration);
    const parsedPrice = priceBasis === "CUSTOM_QUOTE" ? null : Number(basePrice);

    if (cleanTitle.length < 3 || cleanTitle.length > 160) return setValidationError("Title must be between 3 and 160 characters.");
    if (cleanDescription.length > 5000) return setValidationError("Description must be 5,000 characters or fewer.");
    if (cleanCurrency.length !== 3) return setValidationError("Currency must contain exactly 3 letters.");
    if (!Number.isInteger(parsedDuration) || parsedDuration < 1 || parsedDuration > 365) return setValidationError("Duration must be a whole number from 1 to 365 days.");
    if (priceBasis !== "CUSTOM_QUOTE" && (!Number.isFinite(parsedPrice) || parsedPrice === null || parsedPrice < 0 || parsedPrice > 9999999999.99)) return setValidationError("Enter a valid non-negative base price.");
    if (itineraryId && !compatibleItineraries.some((item) => item.id === itineraryId)) return setValidationError("Choose an itinerary whose duration matches this tour.");

    onSubmit({
      title: cleanTitle,
      description: cleanDescription || null,
      currency: cleanCurrency,
      priceBasis,
      basePrice: parsedPrice,
      durationDays: parsedDuration,
      defaultItineraryTemplateId: itineraryId || null,
    });
  }

  return (
    <form onSubmit={submit} className="space-y-5 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div><h2 className="text-lg font-semibold text-slate-900">{tour ? "Edit tour" : "Create tour"}</h2><p className="mt-1 text-sm text-slate-500">Tours are created as drafts. Publishing is a separate action.</p></div>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="text-sm font-medium text-slate-700 sm:col-span-2">Title<input value={title} onChange={(event) => setTitle(event.target.value)} maxLength={160} minLength={3} required className={fieldClass} /></label>
        <label className="text-sm font-medium text-slate-700 sm:col-span-2">Description<textarea value={description} onChange={(event) => setDescription(event.target.value)} maxLength={5000} rows={5} className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-teal-600" /></label>
        <label className="text-sm font-medium text-slate-700">Duration (days)<input type="number" min="1" max="365" step="1" required value={duration} onChange={(event) => { const nextDuration = Number(event.target.value); setDuration(event.target.value); if (itineraries && itineraryId && !itineraries.some((item) => item.id === itineraryId && item.durationDays === nextDuration)) setItineraryId(""); }} className={fieldClass} /></label>
        <label className="text-sm font-medium text-slate-700">Currency<input value={currency} onChange={(event) => setCurrency(event.target.value.toUpperCase())} maxLength={3} required className={fieldClass} /></label>
        <label className="text-sm font-medium text-slate-700">Pricing basis<select value={priceBasis} onChange={(event) => { const selected = priceBasisOptions.find((item) => item.value === event.target.value); setPriceBasis(selected?.value ?? "CUSTOM_QUOTE"); }} className={fieldClass}>{priceBasisOptions.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}</select></label>
        {priceBasis !== "CUSTOM_QUOTE" && <label className="text-sm font-medium text-slate-700">Base price<input type="number" min="0" max="9999999999.99" step="any" required value={basePrice} onChange={(event) => setBasePrice(event.target.value)} className={fieldClass} /></label>}
        <label className="text-sm font-medium text-slate-700 sm:col-span-2">Default itinerary template<select value={itineraryId} onChange={(event) => setItineraryId(event.target.value)} className={fieldClass}><option value="">No default itinerary</option>{itineraryId && !compatibleItineraries.some((item) => item.id === itineraryId) && !itineraries && <option value={itineraryId}>Current itinerary ({itineraryId})</option>}{compatibleItineraries.map((item) => <option key={item.id} value={item.id}>{item.name} · {item.durationDays} day(s) · {item.status.toLowerCase()}</option>)}</select><span className="mt-1 block text-xs text-slate-500">Only templates matching the tour duration are offered. The API validates that the itinerary belongs to the tour organization.</span></label>
      </div>
      {(validationError || errorMessage) && <p role="alert" className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">{validationError || errorMessage}</p>}
      <div className="flex justify-end gap-2"><button type="button" onClick={onCancel} disabled={pending} className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 disabled:opacity-50">Cancel</button><button type="submit" disabled={pending} className="rounded-lg bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-800 disabled:opacity-50">{pending ? "Saving…" : tour ? "Save tour" : "Create draft"}</button></div>
    </form>
  );
}
