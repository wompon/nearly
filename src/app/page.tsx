import { SiteHeader } from "@/components/SiteHeader";
import { DealList } from "@/components/DealList";
import { listCoupons } from "@/lib/coupons";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const coupons = await listCoupons();
  const usingSample = coupons.some((c) => c.created_by === "sample");

  return (
    <main>
      <section className="hero">
        <div className="hero-media" aria-hidden="true">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=2400&q=80"
            alt=""
          />
          <div className="hero-wash" />
        </div>
        <div className="hero-content">
          <SiteHeader />
          <div className="hero-copy">
            <p className="brand-mark">Nearly</p>
            <h1>Deals from shops around the corner.</h1>
            <p className="lede">
              A simple coupon board for local businesses and neighbors hunting
              for a good deal nearby.
            </p>
            <div className="cta-row">
              <a className="primary-btn" href="#deals">
                See today&apos;s deals
              </a>
              <Link className="ghost-btn" href="/submit">
                List your business
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section id="deals" className="section deals-section">
        <div className="section-intro">
          <h2>Nearby right now</h2>
          <p>
            Tap a deal to reveal the code. Show it at the register.
            {usingSample ? " Sample deals are loaded so you can try the flow." : ""}
          </p>
        </div>
        <DealList initialCoupons={coupons} />
      </section>

      <footer className="site-footer">
        <p>
          <span className="wordmark">Nearly</span> · Local deals, walking
          distance.
        </p>
      </footer>
    </main>
  );
}
