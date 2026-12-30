import axios from "axios";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { useCreatePublicInquiry } from "../hooks/useInquiries";

const publicInquirySchema = z
  .object({
    guestName: z.string().trim().min(2, "Enter at least 2 characters.").max(160),
    guestEmail: z.string().trim().email("Enter a valid email address.").max(254),
    guestPhone: z.string().trim().max(40, "Phone number must be 40 characters or fewer."),
    startDate: z.string(),
    endDate: z.string(),
    guestCount: z
      .string()
      .regex(/^\d+$/, "Enter a whole number of guests.")
      .refine((value) => Number(value) >= 1 && Number(value) <= 100, {
        message: "Guest count must be between 1 and 100.",
      }),
    pickupLocation: z.string().trim().max(250, "Pickup location must be 250 characters or fewer."),
    specialRequests: z.string().trim().max(3000, "Requests must be 3000 characters or fewer."),
  })
  .superRefine((values, context) => {
    if (values.startDate && values.endDate && values.endDate < values.startDate) {
      context.addIssue({
        code: "custom",
        path: ["endDate"],
        message: "End date cannot be earlier than start date.",
      });
    }
  });

type PublicInquiryFormValues = z.infer<typeof publicInquirySchema>;

interface PublicInquiryFormProps {
  tourId?: string;
  tourTitle: string;
  itinerary?: {
    templateId: string;
    name: string;
    durationDays: number;
  };
}

function getSubmissionError(error: unknown) {
  if (axios.isAxiosError<{ message?: string }>(error)) {
    if (error.response?.data.message) return error.response.data.message;
    if (!error.response) return "Unable to connect. Check your connection and try again.";
  }

  return "We couldn't submit your inquiry. Please try again.";
}

const fieldClassName =
  "mt-1 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-teal-700 focus:ring-2 focus:ring-teal-100";

export default function PublicInquiryForm({
  tourId,
  tourTitle,
  itinerary,
}: PublicInquiryFormProps) {
  const createInquiry = useCreatePublicInquiry();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<PublicInquiryFormValues>({
    resolver: zodResolver(publicInquirySchema),
    defaultValues: {
      guestName: "",
      guestEmail: "",
      guestPhone: "",
      startDate: "",
      endDate: "",
      guestCount: "1",
      pickupLocation: "",
      specialRequests: "",
    },
  });

  const onSubmit = async (values: PublicInquiryFormValues) => {
    createInquiry.reset();
    try {
      await createInquiry.mutateAsync({
        ...(tourId ? { tourId } : {}),
        ...(itinerary
          ? {
              itinerary: {
                type: "TEMPLATE",
                templateId: itinerary.templateId,
                name: itinerary.name,
                durationDays: itinerary.durationDays,
              },
            }
          : {}),
        guestName: values.guestName.trim(),
        guestEmail: values.guestEmail.trim(),
        ...(values.guestPhone.trim() && { guestPhone: values.guestPhone.trim() }),
        ...(values.startDate && { startDate: `${values.startDate}T00:00:00.000Z` }),
        ...(values.endDate && { endDate: `${values.endDate}T00:00:00.000Z` }),
        guestCount: Number(values.guestCount),
        ...(values.pickupLocation.trim() && { pickupLocation: values.pickupLocation.trim() }),
        ...(values.specialRequests.trim() && { specialRequests: values.specialRequests.trim() }),
      });
      reset();
    } catch {
      // The mutation error is shown in the form below.
    }
  };

  if (createInquiry.isSuccess) {
    return (
      <section className="mt-8 rounded-2xl border border-emerald-200 bg-emerald-50 p-6" aria-live="polite">
        <h2 className="text-xl font-bold text-emerald-900">Inquiry submitted</h2>
        <p className="mt-2 text-sm leading-6 text-emerald-800">
          Thanks for asking about {tourTitle}. Our team will follow up using the contact details you provided.
        </p>
        <button
          type="button"
          onClick={() => createInquiry.reset()}
          className="mt-4 rounded-lg border border-emerald-700 px-4 py-2 text-sm font-semibold text-emerald-800 transition hover:bg-emerald-100"
        >
          Send another inquiry
        </button>
      </section>
    );
  }

  return (
    <section id="inquiry-form" className="mt-8 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <h2 className="text-xl font-bold text-slate-900">
        {itinerary ? "Request this itinerary" : "Ask about this tour"}
      </h2>
      <p className="mt-1 text-sm text-slate-500">
        Share your plans and we’ll get back to you.
      </p>

      <form className="mt-5 space-y-4" onSubmit={handleSubmit(onSubmit)} noValidate>
        <div>
          <label htmlFor="inquiry-guest-name" className="text-sm font-medium text-slate-700">Full name <span aria-hidden="true">*</span></label>
          <input id="inquiry-guest-name" autoComplete="name" className={fieldClassName} aria-invalid={Boolean(errors.guestName)} aria-describedby={errors.guestName ? "inquiry-guest-name-error" : undefined} {...register("guestName")} />
          {errors.guestName && <p id="inquiry-guest-name-error" className="mt-1 text-sm text-red-700">{errors.guestName.message}</p>}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="inquiry-guest-email" className="text-sm font-medium text-slate-700">Email <span aria-hidden="true">*</span></label>
            <input id="inquiry-guest-email" type="email" autoComplete="email" className={fieldClassName} aria-invalid={Boolean(errors.guestEmail)} aria-describedby={errors.guestEmail ? "inquiry-guest-email-error" : undefined} {...register("guestEmail")} />
            {errors.guestEmail && <p id="inquiry-guest-email-error" className="mt-1 text-sm text-red-700">{errors.guestEmail.message}</p>}
          </div>
          <div>
            <label htmlFor="inquiry-guest-phone" className="text-sm font-medium text-slate-700">Phone (optional)</label>
            <input id="inquiry-guest-phone" type="tel" autoComplete="tel" maxLength={40} className={fieldClassName} aria-invalid={Boolean(errors.guestPhone)} aria-describedby={errors.guestPhone ? "inquiry-guest-phone-error" : undefined} {...register("guestPhone")} />
            {errors.guestPhone && <p id="inquiry-guest-phone-error" className="mt-1 text-sm text-red-700">{errors.guestPhone.message}</p>}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="inquiry-start-date" className="text-sm font-medium text-slate-700">Preferred start date (optional)</label>
            <input id="inquiry-start-date" type="date" className={fieldClassName} aria-invalid={Boolean(errors.startDate)} {...register("startDate")} />
          </div>
          <div>
            <label htmlFor="inquiry-end-date" className="text-sm font-medium text-slate-700">Preferred end date (optional)</label>
            <input id="inquiry-end-date" type="date" className={fieldClassName} aria-invalid={Boolean(errors.endDate)} aria-describedby={errors.endDate ? "inquiry-end-date-error" : undefined} {...register("endDate")} />
            {errors.endDate && <p id="inquiry-end-date-error" className="mt-1 text-sm text-red-700">{errors.endDate.message}</p>}
          </div>
        </div>

        <div>
          <label htmlFor="inquiry-guest-count" className="text-sm font-medium text-slate-700">Number of guests <span aria-hidden="true">*</span></label>
          <input id="inquiry-guest-count" type="number" min={1} max={100} step={1} className={fieldClassName} aria-invalid={Boolean(errors.guestCount)} aria-describedby={errors.guestCount ? "inquiry-guest-count-error" : undefined} {...register("guestCount")} />
          {errors.guestCount && <p id="inquiry-guest-count-error" className="mt-1 text-sm text-red-700">{errors.guestCount.message}</p>}
        </div>

        <div>
          <label htmlFor="inquiry-pickup" className="text-sm font-medium text-slate-700">Pickup location (optional)</label>
          <input id="inquiry-pickup" maxLength={250} className={fieldClassName} aria-invalid={Boolean(errors.pickupLocation)} aria-describedby={errors.pickupLocation ? "inquiry-pickup-error" : undefined} {...register("pickupLocation")} />
          {errors.pickupLocation && <p id="inquiry-pickup-error" className="mt-1 text-sm text-red-700">{errors.pickupLocation.message}</p>}
        </div>

        <div>
          <label htmlFor="inquiry-requests" className="text-sm font-medium text-slate-700">Special requests (optional)</label>
          <textarea id="inquiry-requests" rows={4} maxLength={3000} className={fieldClassName} aria-invalid={Boolean(errors.specialRequests)} aria-describedby={errors.specialRequests ? "inquiry-requests-error" : undefined} {...register("specialRequests")} />
          {errors.specialRequests && <p id="inquiry-requests-error" className="mt-1 text-sm text-red-700">{errors.specialRequests.message}</p>}
        </div>

        {createInquiry.isError && (
          <p className="rounded-lg bg-red-50 p-3 text-sm text-red-800" role="alert">
            {getSubmissionError(createInquiry.error)}
          </p>
        )}

        <button
          type="submit"
          disabled={createInquiry.isPending}
          className="w-full rounded-xl bg-teal-700 px-5 py-3 font-semibold text-white transition hover:bg-teal-800 focus:outline-none focus:ring-2 focus:ring-teal-600 focus:ring-offset-2 disabled:cursor-wait disabled:opacity-60"
        >
          {createInquiry.isPending ? "Sending inquiry..." : "Send inquiry"}
        </button>
      </form>
    </section>
  );
}
