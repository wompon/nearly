create table if not exists coupons (
  id serial primary key,
  business_name text not null,
  title text not null,
  description text not null,
  category text not null,
  neighborhood text not null,
  discount_label text not null,
  code text not null,
  expires_on date not null,
  created_by text,
  created_at timestamptz not null default now()
);

create index if not exists coupons_category_idx on coupons (category);
create index if not exists coupons_expires_on_idx on coupons (expires_on);
