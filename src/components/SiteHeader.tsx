import Link from "next/link";

export function SiteHeader() {
  return (
    <header className="site-header">
      <Link href="/" className="wordmark" aria-label="Nearly home">
        Nearly
      </Link>
      <nav className="site-nav" aria-label="Primary">
        <a href="/#deals">Deals</a>
        <Link href="/submit">List a deal</Link>
      </nav>
    </header>
  );
}
