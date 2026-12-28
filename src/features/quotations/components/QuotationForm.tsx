import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";

import type {
  CreateQuotationInput,
  Quotation,
  QuotationItemInput,
  UpdateQuotationInput,
} from "../types/quotation.types";

type FormItem = {
  description: string;
  quantity: string;
  unitPrice: string;
};

interface QuotationFormProps {
  quotation?: Quotation;
  inquiryId?: string;
  pending: boolean;
  submitError?: string;
  onCancel?: () => void;
  onSubmit: (
    payload: CreateQuotationInput | UpdateQuotationInput,
  ) => void;
}

const fieldClass =
  "mt-1 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-800 outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-600/10";

function initialItems(quotation?: Quotation): FormItem[] {
  if (!quotation) {
    return [{ description: "", quantity: "1", unitPrice: "0" }];
  }

  return quotation.QuotationItem.map((item) => ({
    description: item.description,
    quantity: item.quantity,
    unitPrice: item.unitPrice,
  }));
}

function toLocalDateTime(value: string | null) {
  if (!value) return "";
  const date = new Date(value);
  const offset = date.getTimezoneOffset() * 60_000;
  return new Date(date.getTime() - offset).toISOString().slice(0, 16);
}

export default function QuotationForm({
  quotation,
  inquiryId,
  pending,
  submitError,
  onCancel,
  onSubmit,
}: QuotationFormProps) {
  const [items, setItems] = useState<FormItem[]>(() => initialItems(quotation));
  const [currency, setCurrency] = useState(quotation?.currency ?? "PHP");
  const [validUntil, setValidUntil] = useState(() =>
    toLocalDateTime(quotation?.validUntil ?? null),
  );
  const [terms, setTerms] = useState(quotation?.terms ?? "");
  const [validationError, setValidationError] = useState("");

  function updateItem(index: number, field: keyof FormItem, value: string) {
    setItems((current) =>
      current.map((item, itemIndex) =>
        itemIndex === index ? { ...item, [field]: value } : item,
      ),
    );
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setValidationError("");

    if (currency.trim().length !== 3) {
      setValidationError("Currency must contain exactly 3 characters.");
      return;
    }

    if (terms.length > 5000) {
      setValidationError("Terms must be 5,000 characters or fewer.");
      return;
    }

    const parsedItems: QuotationItemInput[] = [];
    for (const [index, item] of items.entries()) {
      const description = item.description.trim();
      const quantity = Number(item.quantity);
      const unitPrice = Number(item.unitPrice);

      if (description.length < 2 || description.length > 500) {
        setValidationError(
          `Item ${index + 1}: description must be between 2 and 500 characters.`,
        );
        return;
      }

      if (!Number.isFinite(quantity) || quantity <= 0 || quantity > 999999) {
        setValidationError(
          `Item ${index + 1}: quantity must be greater than 0 and no more than 999,999.`,
        );
        return;
      }

      if (
        !Number.isFinite(unitPrice) ||
        unitPrice < 0 ||
        unitPrice > 9999999999.99
      ) {
        setValidationError(
          `Item ${index + 1}: unit price must be 0 or greater and within the supported limit.`,
        );
        return;
      }

      parsedItems.push({ description, quantity, unitPrice });
    }

    if (parsedItems.length === 0 || parsedItems.length > 100) {
      setValidationError("A quotation must contain between 1 and 100 items.");
      return;
    }

    let validity: string | null = null;
    if (validUntil) {
      const parsedDate = new Date(validUntil);
      if (Number.isNaN(parsedDate.getTime()) || parsedDate.getTime() <= Date.now()) {
        setValidationError("The validity date must be in the future.");
        return;
      }
      validity = parsedDate.toISOString();
    }

    const common = {
      items: parsedItems,
      currency: currency.trim(),
      validUntil: validity,
      terms: terms.trim() || null,
    };

    if (quotation) {
      onSubmit(common);
    } else if (inquiryId) {
      onSubmit({ ...common, inquiryId });
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm shadow-slate-100/50">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Line items</h2>
            <p className="mt-1 text-sm text-slate-500">
              Enter the item pricing; totals are calculated by the quotation API.
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              setItems((current) => [
                ...current,
                { description: "", quantity: "1", unitPrice: "0" },
              ])
            }
            disabled={items.length >= 100}
            className="inline-flex h-9 items-center gap-2 rounded-lg border border-slate-200 px-3 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            <Plus size={15} />
            Add item
          </button>
        </div>

        <div className="space-y-4 pt-4">
          {items.map((item, index) => (
            <div
              key={index}
              className="grid gap-3 border-b border-slate-100 pb-4 last:border-0 last:pb-0 sm:grid-cols-[minmax(12rem,1fr)_8rem_10rem_auto] sm:items-end"
            >
              <label className="text-sm font-medium text-slate-700">
                Description
                <input
                  value={item.description}
                  onChange={(event) =>
                    updateItem(index, "description", event.target.value)
                  }
                  maxLength={500}
                  required
                  className={fieldClass}
                />
              </label>
              <label className="text-sm font-medium text-slate-700">
                Quantity
                <input
                  type="number"
                  value={item.quantity}
                  onChange={(event) =>
                    updateItem(index, "quantity", event.target.value)
                  }
                  min="0"
                  max="999999"
                  step="any"
                  required
                  className={fieldClass}
                />
              </label>
              <label className="text-sm font-medium text-slate-700">
                Unit price
                <input
                  type="number"
                  value={item.unitPrice}
                  onChange={(event) =>
                    updateItem(index, "unitPrice", event.target.value)
                  }
                  min="0"
                  max="9999999999.99"
                  step="any"
                  required
                  className={fieldClass}
                />
              </label>
              <button
                type="button"
                aria-label={`Remove item ${index + 1}`}
                title="Remove item"
                disabled={items.length === 1}
                onClick={() =>
                  setItems((current) =>
                    current.filter((_, itemIndex) => itemIndex !== index),
                  )
                }
                className="mb-0.5 inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:bg-rose-50 hover:text-rose-700 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Trash2 size={16} />
              </button>
            </div>
          ))}
        </div>
      </section>

      <section className="grid gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm shadow-slate-100/50 sm:grid-cols-2">
        <label className="text-sm font-medium text-slate-700">
          Currency
          <input
            value={currency}
            onChange={(event) => setCurrency(event.target.value)}
            maxLength={3}
            required
            className={fieldClass}
          />
        </label>
        <label className="text-sm font-medium text-slate-700">
          Valid until
          <input
            type="datetime-local"
            value={validUntil}
            onChange={(event) => setValidUntil(event.target.value)}
            className={fieldClass}
          />
        </label>
        <label className="text-sm font-medium text-slate-700 sm:col-span-2">
          Terms
          <textarea
            value={terms}
            onChange={(event) => setTerms(event.target.value)}
            maxLength={5000}
            rows={4}
            className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-600/10"
          />
        </label>
      </section>

      {(validationError || submitError) && (
        <p role="alert" className="text-sm text-red-700">
          {validationError || submitError}
        </p>
      )}

      <div className="flex justify-end">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            disabled={pending}
            className="mr-2 inline-flex h-10 items-center justify-center rounded-lg border border-slate-200 px-4 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-50"
          >
            Cancel
          </button>
        )}
        <button
          type="submit"
          disabled={pending}
          className="inline-flex h-10 items-center justify-center rounded-lg bg-teal-700 px-5 text-sm font-semibold text-white hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {pending
            ? "Saving..."
            : quotation
              ? "Save draft"
              : "Create draft quotation"}
        </button>
      </div>
    </form>
  );
}