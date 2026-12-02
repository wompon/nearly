import { NextResponse } from "next/server";
import { requireIdentity } from "../../../../cursor/identity";
import { CATEGORIES } from "@/lib/categories";
import { createCoupon } from "@/lib/coupons";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const identity = await requireIdentity(request);
  if (identity instanceof Response) return identity;
  if (identity.kind !== "person") {
    return NextResponse.json(
      { error: "Only signed-in people can post deals." },
      { status: 403, headers: { "cache-control": "private, no-store" } },
    );
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON body." },
      { status: 400, headers: { "cache-control": "private, no-store" } },
    );
  }

  const business_name = String(body.business_name ?? "").trim();
  const title = String(body.title ?? "").trim();
  const description = String(body.description ?? "").trim();
  const category = String(body.category ?? "").trim();
  const neighborhood = String(body.neighborhood ?? "").trim();
  const discount_label = String(body.discount_label ?? "").trim();
  const code = String(body.code ?? "")
    .trim()
    .toUpperCase()
    .replace(/\s+/g, "");
  const expires_on = String(body.expires_on ?? "").trim();

  if (
    !business_name ||
    !title ||
    !description ||
    !neighborhood ||
    !discount_label ||
    !code ||
    !expires_on
  ) {
    return NextResponse.json(
      { error: "Please fill in every field." },
      { status: 400, headers: { "cache-control": "private, no-store" } },
    );
  }

  if (!CATEGORIES.includes(category as (typeof CATEGORIES)[number])) {
    return NextResponse.json(
      { error: "Pick a valid category." },
      { status: 400, headers: { "cache-control": "private, no-store" } },
    );
  }

  if (!/^\d{4}-\d{2}-\d{2}$/.test(expires_on)) {
    return NextResponse.json(
      { error: "Use a valid expiration date." },
      { status: 400, headers: { "cache-control": "private, no-store" } },
    );
  }

  const coupon = await createCoupon({
    business_name: business_name.slice(0, 80),
    title: title.slice(0, 100),
    description: description.slice(0, 280),
    category,
    neighborhood: neighborhood.slice(0, 60),
    discount_label: discount_label.slice(0, 40),
    code: code.slice(0, 24),
    expires_on,
    created_by: identity.sub,
  });

  return NextResponse.json(coupon, {
    status: 201,
    headers: { "cache-control": "private, no-store" },
  });
}
