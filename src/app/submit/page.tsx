import Link from "next/link";
import { headers } from "next/headers";
import { SiteHeader } from "@/components/SiteHeader";
import { SubmitForm } from "@/components/SubmitForm";
import { getIdentity } from "../../../cursor/identity";

export const dynamic = "force-dynamic";

export default async function SubmitPage() {
  const headerList = await headers();
  const identity = await getIdentity(headerList);
  const signedIn = identity.verified && identity.kind === "person";

  return (
    <main className="submit-page">
      <div className="submit-shell">
        <SiteHeader />
        <section className="section submit-section">
          <div className="section-intro">
            <p className="eyebrow">For local businesses</p>
            <h1>List a deal on Nearly</h1>
            <p>
              Post a coupon your neighbors can use this week. Keep it simple:
              one offer, one code, one expiration date.
            </p>
          </div>

          {signedIn ? (
            <>
              <p className="viewer-note">
                Posting as {identity.name || identity.email || "signed-in user"}
                {identity.simulated ? " (simulated local viewer)" : ""}.
              </p>
              <SubmitForm />
            </>
          ) : (
            <div className="sign-in-note">
              <p>
                Posting a deal needs a signed-in Cursor account. Publish Nearly
                as private or team so you can add deals, or keep browsing the
                sample board on the home page.
              </p>
              <Link className="primary-btn" href="/">
                Back to deals
              </Link>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
