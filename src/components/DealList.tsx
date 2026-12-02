"use client";

import { useMemo, useState, useTransition } from "react";
import type { Coupon } from "@/lib/coupons";
import { CATEGORIES } from "@/lib/categories";

type Props = {
  initialCoupons: Coupon[];
};

function formatExpiry(value: string) {
  const date = new Date(`${value}T12:00:00`);
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "America/New_York",
  });
}

export function DealList({ initialCoupons }: Props) {
  const [category, setCategory] = useState<string>("All");
  const [openId, setOpenId] = useState<number | null>(null);
  const [copiedId, setCopiedId] = useState<number | null>(null);
  const [, startTransition] = useTransition();

  const coupons = useMemo(() => {
    if (category === "All") return initialCoupons;
    return initialCoupons.filter((c) => c.category === category);
  }, [category, initialCoupons]);

  async function copyCode(coupon: Coupon) {
    try {
      await navigator.clipboard.writeText(coupon.code);
      setCopiedId(coupon.id);
      window.setTimeout(() => setCopiedId(null), 1600);
    } catch {
      setOpenId(coupon.id);
    }
  }

  return (
    <div className="deals-panel">
      <div className="filter-row" role="tablist" aria-label="Filter by category">
        {["All", ...CATEGORIES].map((item) => {
          const active = category === item;
          return (
            <button
              key={item}
              type="button"
              role="tab"
              aria-selected={active}
              className={active ? "filter-chip is-active" : "filter-chip"}
              onClick={() =>
                startTransition(() => {
                  setCategory(item);
                  setOpenId(null);
                })
              }
            >
              {item}
            </button>
          );
        })}
      </div>

      <ul className="deal-list">
        {coupons.map((coupon, index) => {
          const open = openId === coupon.id;
          const sample = coupon.created_by === "sample";
          return (
            <li
              key={coupon.id}
              className="deal-row"
              style={{ animationDelay: `${index * 45}ms` }}
            >
              <button
                type="button"
                className="deal-toggle"
                aria-expanded={open}
                onClick={() => setOpenId(open ? null : coupon.id)}
              >
                <span className="deal-discount">{coupon.discount_label}</span>
                <span className="deal-copy">
                  <span className="deal-business">{coupon.business_name}</span>
                  <span className="deal-title">{coupon.title}</span>
                  <span className="deal-meta">
                    {coupon.neighborhood} · {coupon.category}
                    {sample ? " · Sample deal" : ""}
                  </span>
                </span>
                <span className="deal-chevron" aria-hidden>
                  {open ? "−" : "+"}
                </span>
              </button>
              {open ? (
                <div className="deal-details">
                  <p>{coupon.description}</p>
                  <p className="deal-expires">
                    Expires {formatExpiry(coupon.expires_on)}
                  </p>
                  <div className="code-row">
                    <code>{coupon.code}</code>
                    <button
                      type="button"
                      className="copy-btn"
                      onClick={() => copyCode(coupon)}
                    >
                      {copiedId === coupon.id ? "Copied" : "Copy code"}
                    </button>
                  </div>
                </div>
              ) : null}
            </li>
          );
        })}
      </ul>

      {coupons.length === 0 ? (
        <p className="empty-state">No deals in this category right now.</p>
      ) : null}
    </div>
  );
}
