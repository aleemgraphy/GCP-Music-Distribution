import Link from "next/link";
import { ArrowUpRight, Music2 } from "lucide-react";

const nav = [
  ["Distribution", "/distribution"],
  ["Artist Services", "/artist-services"],
  ["Promotions", "/promotions"],
  ["Artists", "/artists"],
  ["Pricing", "/pricing"],
];

export function PublicShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="public-site">
      <header className="site-header">
        <div className="site-header-inner">
          <Link href="/" className="brand-lockup" aria-label="G-C-P home">
            <span className="brand-mark"><Music2 aria-hidden="true" /></span>
            <span>G-C-P<span className="brand-period">.</span></span>
          </Link>

          <nav className="desktop-nav" aria-label="Primary navigation">
            {nav.map(([label, href]) => (
              <Link key={href} href={href}>{label}</Link>
            ))}
          </nav>

          <div className="header-actions">
            <Link href="/sign-in" className="login-link">Log in</Link>
            <Link href="/sign-up" className="header-cta">
              Join G-C-P <ArrowUpRight aria-hidden="true" />
            </Link>
          </div>

          <details className="mobile-menu">
            <summary aria-label="Open navigation menu"><span /><span /></summary>
            <nav aria-label="Mobile navigation">
              {nav.map(([label, href]) => <Link key={href} href={href}>{label}</Link>)}
              <Link href="/help">Help & support</Link>
              <Link href="/sign-in">Log in</Link>
            </nav>
          </details>
        </div>
      </header>

      {children}

      <footer className="site-footer">
        <div className="footer-main">
          <div className="footer-brand">
            <Link href="/" className="brand-lockup">
              <span className="brand-mark"><Music2 aria-hidden="true" /></span>
              <span>G-C-P<span className="brand-period">.</span></span>
            </Link>
            <p>Independent sound.<br />A wider stage.</p>
            <span className="footer-location">Kampala, Uganda · Africa</span>
          </div>
          <div className="footer-column">
            <h2>Explore</h2>
            <Link href="/distribution">Distribution</Link>
            <Link href="/promotions">Promotions</Link>
            <Link href="/artist-services">Artist services</Link>
            <Link href="/pricing">Pricing</Link>
          </div>
          <div className="footer-column">
            <h2>For artists</h2>
            <Link href="/dashboard">Artist portal</Link>
            <Link href="/artists">Artist stories</Link>
            <Link href="/help">Help center</Link>
            <Link href="/contact">Contact us</Link>
          </div>
          <div className="footer-column">
            <h2>Company</h2>
            <Link href="/about">About G-C-P</Link>
            <Link href="/privacy">Privacy</Link>
            <Link href="/terms">Terms</Link>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© Golf Coast Production</span>
          <span>Built for the sound of Africa.</span>
        </div>
      </footer>
    </div>
  );
}
