import { sql } from "./db";
import { CATEGORIES, type Category } from "./categories";

export type Coupon = {
  id: number;
  business_name: string;
  title: string;
  description: string;
  category: string;
  neighborhood: string;
  discount_label: string;
  code: string;
  expires_on: string;
  created_by: string | null;
  created_at: string;
};

export { CATEGORIES, type Category };

const SAMPLE_COUPONS: Omit<Coupon, "id" | "created_at" | "created_by">[] = [
  {
    business_name: "Maple & Main Cafe",
    title: "Free pastry with any latte",
    description:
      "Grab a drip or specialty coffee and take home a fresh pastry on us. Valid weekdays before 11am.",
    category: "Food",
    neighborhood: "Downtown",
    discount_label: "Free pastry",
    code: "MAPLELATTE",
    expires_on: "2027-06-30",
  },
  {
    business_name: "Riverbend Books",
    title: "15% off any new hardcover",
    description:
      "Browse the front table and save on new releases. One hardcover per visit.",
    category: "Retail",
    neighborhood: "Riverwalk",
    discount_label: "15% off",
    code: "READLOCAL",
    expires_on: "2027-05-15",
  },
  {
    business_name: "Oak Street Barbers",
    title: "$10 off a cut and style",
    description:
      "Walk-ins welcome Tuesday through Thursday. Show the code at the chair.",
    category: "Services",
    neighborhood: "Oak Street",
    discount_label: "$10 off",
    code: "OAKCUT10",
    expires_on: "2027-08-01",
  },
  {
    business_name: "Lantern Bowl",
    title: "Buy one game, get one free",
    description:
      "Weeknight lanes after 7pm. Valid for groups up to six. Shoes not included.",
    category: "Fun",
    neighborhood: "West End",
    discount_label: "BOGO game",
    code: "LANTERN2",
    expires_on: "2027-04-30",
  },
  {
    business_name: "Green Grocer Co-op",
    title: "$5 off a $25 produce haul",
    description:
      "Stock up on seasonal fruit and veg from nearby farms. Members and guests welcome.",
    category: "Food",
    neighborhood: "Market Square",
    discount_label: "$5 off $25",
    code: "FRESH5",
    expires_on: "2027-07-20",
  },
  {
    business_name: "Petal & Stem",
    title: "Bouquet upgrade free",
    description:
      "Buy any wrapped bouquet and we bump it to the next size. Same-day pickups only.",
    category: "Retail",
    neighborhood: "Downtown",
    discount_label: "Free upgrade",
    code: "PETALUP",
    expires_on: "2027-05-31",
  },
];

let seeded = false;
let memory: Coupon[] | null = null;
let memoryId = 1;

function seedMemory(): Coupon[] {
  const now = new Date().toISOString();
  const rows = SAMPLE_COUPONS.map((coupon, index) => ({
    ...coupon,
    id: index + 1,
    created_by: "sample",
    created_at: now,
  }));
  memoryId = rows.length + 1;
  return rows;
}

function today(): string {
  return new Date().toISOString().slice(0, 10);
}

async function ensureSeeded() {
  if (seeded) return;
  try {
    const existing = await sql<{ count: string }>(
      "select count(*)::text as count from coupons",
    );
    const count = Number(existing[0]?.count ?? 0);
    if (count === 0) {
      for (const coupon of SAMPLE_COUPONS) {
        await sql(
          `insert into coupons
            (business_name, title, description, category, neighborhood, discount_label, code, expires_on, created_by)
           values ($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
          [
            coupon.business_name,
            coupon.title,
            coupon.description,
            coupon.category,
            coupon.neighborhood,
            coupon.discount_label,
            coupon.code,
            coupon.expires_on,
            "sample",
          ],
        );
      }
    }
  } catch {
    memory = seedMemory();
  }
  seeded = true;
}

export async function listCoupons(category?: string): Promise<Coupon[]> {
  await ensureSeeded();
  if (memory) {
    return memory.filter((coupon) => {
      if (coupon.expires_on < today()) return false;
      if (category && category !== "All" && coupon.category !== category) return false;
      return true;
    });
  }
  if (category && category !== "All") {
    return sql<Coupon>(
      `select id, business_name, title, description, category, neighborhood,
              discount_label, code, expires_on::text, created_by, created_at::text
       from coupons
       where expires_on >= current_date and category = $1
       order by expires_on asc, id asc`,
      [category],
    );
  }
  return sql<Coupon>(
    `select id, business_name, title, description, category, neighborhood,
            discount_label, code, expires_on::text, created_by, created_at::text
     from coupons
     where expires_on >= current_date
     order by expires_on asc, id asc`,
  );
}

export async function createCoupon(input: {
  business_name: string;
  title: string;
  description: string;
  category: string;
  neighborhood: string;
  discount_label: string;
  code: string;
  expires_on: string;
  created_by: string;
}): Promise<Coupon> {
  await ensureSeeded();
  if (memory) {
    const row: Coupon = {
      ...input,
      id: memoryId++,
      created_at: new Date().toISOString(),
    };
    memory.push(row);
    return row;
  }
  const rows = await sql<Coupon>(
    `insert into coupons
      (business_name, title, description, category, neighborhood, discount_label, code, expires_on, created_by)
     values ($1,$2,$3,$4,$5,$6,$7,$8,$9)
     returning id, business_name, title, description, category, neighborhood,
               discount_label, code, expires_on::text, created_by, created_at::text`,
    [
      input.business_name,
      input.title,
      input.description,
      input.category,
      input.neighborhood,
      input.discount_label,
      input.code,
      input.expires_on,
      input.created_by,
    ],
  );
  return rows[0];
}
