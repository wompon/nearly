"use client";

import { FormEvent, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { CATEGORIES } from "@/lib/categories";

export function SubmitForm() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [pending, startTransition] = useTransition();

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    const form = event.currentTarget;
    const data = new FormData(form);
    const payload = Object.fromEntries(data.entries());

    startTransition(async () => {
      const response = await fetch("/api/coupons", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!response.ok) {
        const body = (await response.json().catch(() => null)) as {
          error?: string;
        } | null;
        setError(body?.error ?? "Could not save that deal. Try again.");
        return;
      }
      setDone(true);
      form.reset();
      router.refresh();
    });
  }

  return (
    <form className="submit-form" onSubmit={onSubmit}>
      <label>
        Business name
        <input name="business_name" required maxLength={80} />
      </label>
      <label>
        Deal title
        <input name="title" required maxLength={100} />
      </label>
      <label>
        Short description
        <textarea name="description" required maxLength={280} rows={3} />
      </label>
      <div className="form-grid">
        <label>
          Category
          <select name="category" required defaultValue="Food">
            {CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </label>
        <label>
          Neighborhood
          <input name="neighborhood" required maxLength={60} />
        </label>
      </div>
      <div className="form-grid">
        <label>
          Discount label
          <input
            name="discount_label"
            required
            maxLength={40}
            placeholder="20% off"
          />
        </label>
        <label>
          Coupon code
          <input name="code" required maxLength={24} placeholder="SAVE20" />
        </label>
      </div>
      <label>
        Expires on
        <input name="expires_on" type="date" required />
      </label>

      {error ? <p className="form-error">{error}</p> : null}
      {done ? (
        <p className="form-success">Deal posted. Locals can find it on the home page.</p>
      ) : null}

      <button type="submit" className="primary-btn" disabled={pending}>
        {pending ? "Posting…" : "Post deal"}
      </button>
    </form>
  );
}
