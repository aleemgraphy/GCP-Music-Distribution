import Link from "next/link";
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  AudioLines,
  Disc3,
  Globe2,
  Headphones,
  Mic2,
  Play,
  Radio,
  Sparkles,
} from "lucide-react";
import { PublicShell } from "@/components/layout/public-shell";

const services = [
  {
    icon: Disc3,
    number: "01",
    title: "Music distribution",
    copy: "Release intake, delivery coordination and clear status updates — all with a real team behind you.",
    href: "/distribution",
    label: "Explore distribution",
  },
  {
    icon: AudioLines,
    number: "02",
    title: "Release promotion",
    copy: "Campaign support, creative assets and thoughtful ways to bring your next release to the people.",
    href: "/promotions",
    label: "See promotions",
  },
  {
    icon: Mic2,
    number: "03",
    title: "Artist development",
    copy: "Build a stronger identity, grow with intention and get the support to take your next step.",
    href: "/artist-services",
    label: "Meet artist services",
  },
];

function ArtworkTile({ className = "" }: { className?: string }) {
  return (
    <div className={`artwork-tile ${className}`} aria-hidden="true">
      <div className="artwork-orbit" />
      <div className="artwork-sun" />
      <div className="artwork-horizon" />
      <div className="artwork-label">G-C-P · RELEASE ARTWORK</div>
      <div className="artwork-type">YOUR<br />NEXT<br />CHAPTER</div>
      <span className="artwork-stamp">UG</span>
    </div>
  );
}

export default function Home() {
  return (
    <PublicShell>
      <main>
        <section className="hero-section">
          <div className="hero-glow hero-glow-one" />
          <div className="hero-glow hero-glow-two" />
          <div className="hero-inner">
            <div className="hero-art" aria-label="Abstract release artwork illustration">
              <ArtworkTile className="hero-cover" />
              <div className="player-card">
                <div className="player-topline"><span className="player-dot" /> RELEASE PREVIEW</div>
                <div className="player-wave">
                  {Array.from({ length: 34 }, (_, index) => (
                    <span key={index} style={{ height: `${18 + ((index * 17) % 70)}%` }} />
                  ))}
                </div>
                <div className="player-info">
                  <div><strong>Your next release</strong><span>Make it yours</span></div>
                  <span className="player-play"><Play fill="currentColor" size={15} /></span>
                </div>
                <div className="player-progress"><span /></div>
                <div className="player-time"><span>00:00</span><span>PREVIEW</span></div>
              </div>
              <div className="hero-orbit-note"><Headphones /><span>MADE FOR<br />WHAT&apos;S NEXT</span></div>
              <div className="hero-sticker">YOUR SOUND<br /><b>GOES FURTHER</b></div>
            </div>

            <div className="hero-copy">
              <p className="eyebrow"><span className="eyebrow-line" /> GOLF COAST PRODUCTION</p>
              <h1>Your music.<br /><span>Your next move.</span></h1>
              <p className="hero-description">
                Put your sound in motion. Distribution, promotion and artist services
                built around the people making the music.
              </p>
              <div className="hero-actions">
                <Link href="/sign-up" className="button-primary">Start your journey <ArrowUpRight /></Link>
                <Link href="/distribution" className="button-text">See how it works <ArrowRight /></Link>
              </div>
              <div className="hero-footnote"><span className="tiny-equalizer"><i /><i /><i /><i /></span> Rooted in Uganda. Open to the world.</div>
            </div>
          </div>
          <a className="scroll-cue" href="#discover"><span>SCROLL TO EXPLORE</span><ArrowDownRight /></a>
        </section>

        <section className="discover-section section-wrap" id="discover">
          <div className="section-heading centered-heading">
            <p className="eyebrow"><span className="eyebrow-line" /> MADE TO MOVE</p>
            <h2>Big sound starts<br />with a <em>clear path.</em></h2>
            <p>From first upload to the next chapter, we help independent artists move with confidence.</p>
          </div>
          <div className="discover-feature">
            <div className="feature-art">
              <div className="feature-glow" />
              <ArtworkTile className="feature-cover" />
              <span className="feature-tag"><Sparkles /> A GOOD PLACE TO BEGIN</span>
              <div className="feature-caption"><span>01 / THE RELEASE JOURNEY</span><span>G-C-P, UGANDA</span></div>
            </div>
            <div className="feature-copy">
              <span className="feature-index">01 — DISTRIBUTION</span>
              <h3>More than an upload button.</h3>
              <p>Get a clear process for your release: organised metadata, rights-first review and a team that keeps you in the loop.</p>
              <ul className="feature-list">
                <li><span>01</span> A guided release submission</li>
                <li><span>02</span> Human review before partner handoff</li>
                <li><span>03</span> Real status updates, without the guesswork</li>
              </ul>
              <Link href="/distribution" className="button-text">Explore distribution <ArrowRight /></Link>
              <small>Delivery destinations depend on G-C-P’s selected distribution partner.</small>
            </div>
          </div>
        </section>

        <section className="spotlight-section">
          <div className="section-wrap spotlight-inner">
            <div className="spotlight-copy">
              <p className="eyebrow"><span className="eyebrow-line" /> YOUR CAREER, IN FOCUS</p>
              <h2>Independent<br />doesn&apos;t mean<br /><em>on your own.</em></h2>
              <p>Good partnerships make room for your vision. We bring practical support for your music, your audience and what you want to build next.</p>
              <Link href="/artist-services" className="button-primary">Find your support <ArrowUpRight /></Link>
              <div className="spotlight-note"><Globe2 /><span>Uganda first.<br />East Africa and beyond.</span></div>
            </div>
            <div className="spotlight-visual">
              <div className="spotlight-frame">
                <div className="spotlight-frame-top"><span>G-C-P / ARTIST SERVICES</span><span>EST. FOR WHAT&apos;S NEXT</span></div>
                <div className="spotlight-sculpture">
                  <div className="sculpture-disc disc-back" />
                  <div className="sculpture-disc disc-front"><span>G</span></div>
                  <div className="sculpture-orbit" />
                  <div className="sculpture-star">✳</div>
                </div>
                <div className="spotlight-frame-bottom"><span>IDENTITY</span><span>DEVELOPMENT</span><span>CONNECTION</span></div>
              </div>
              <div className="spotlight-stamp">G-C-P<br /><b>STUDIO</b></div>
            </div>
          </div>
        </section>

        <section className="services-section section-wrap">
          <div className="services-heading">
            <div>
              <p className="eyebrow"><span className="eyebrow-line" /> THE G-C-P DIFFERENCE</p>
              <h2>Built around <em>your sound.</em></h2>
            </div>
            <p>Three ways to take your music further. Start with what you need, grow from there.</p>
          </div>
          <div className="service-grid">
            {services.map(({ icon: Icon, number, title, copy, href, label }) => (
              <article className="service-card" key={number}>
                <div className="service-card-top"><span>{number}</span><Icon /></div>
                <h3>{title}</h3>
                <p>{copy}</p>
                <Link href={href}>{label}<ArrowUpRight /></Link>
              </article>
            ))}
          </div>
        </section>

        <section className="artist-section">
          <div className="section-wrap artist-inner">
            <div className="artist-heading">
              <div>
                <p className="eyebrow"><span className="eyebrow-line" /> THE NEXT WAVE</p>
                <h2>Made by artists.<br /><em>Moved together.</em></h2>
              </div>
              <p>Every release begins with a voice worth hearing. Yours belongs in the mix.</p>
            </div>
            <div className="artist-strip">
              <div className="artist-portrait portrait-one"><span className="portrait-shape" /><span className="portrait-caption">YOUR VOICE</span></div>
              <div className="artist-portrait portrait-two"><span className="portrait-shape" /><span className="portrait-caption">YOUR STORY</span></div>
              <div className="artist-portrait portrait-three"><span className="portrait-shape" /><span className="portrait-caption">YOUR SOUND</span></div>
              <Link href="/sign-up" className="artist-invite"><span className="invite-plus">+</span><span>Make your<br />next move.</span><ArrowUpRight /></Link>
            </div>
            <div className="artist-strip-bottom"><span>INDEPENDENT BY NATURE</span><span>CONNECTED BY SOUND <AudioLines /></span></div>
          </div>
        </section>

        <section className="path-section section-wrap">
          <div className="path-heading">
            <div><p className="eyebrow"><span className="eyebrow-line" /> CLEAR FROM THE START</p><h2>Your music,<br /><em>your next move.</em></h2></div>
            <Link href="/dashboard/releases/new" className="button-primary">Submit a release <ArrowUpRight /></Link>
          </div>
          <div className="path-grid">
            {[
              ["01", "Get set up", "Create your artist profile and choose the service that fits."],
              ["02", "Send it through", "Share your music, metadata, artwork and rights details."],
              ["03", "Review together", "Our team checks the details and comes back with clear next steps."],
              ["04", "Move forward", "Approved releases are handed off through our partner workflow."],
            ].map(([number, title, text]) => <article key={number}><span>{number}</span><div><h3>{title}</h3><p>{text}</p></div><ArrowUpRight /></article>)}
          </div>
          <p className="path-disclaimer"><Radio /> G-C-P reviews and coordinates releases. Partner acceptance and store delivery are not guaranteed.</p>
        </section>

        <section className="closing-cta">
          <div className="closing-glow" />
          <div className="closing-content">
            <p className="eyebrow"><span className="eyebrow-line" /> READY WHEN YOU ARE</p>
            <h2>Make room<br />for <em>what&apos;s next.</em></h2>
            <p>Your sound has somewhere to go. Let’s take the first step together.</p>
            <Link href="/sign-up" className="button-primary">Join the G-C-P community <ArrowUpRight /></Link>
          </div>
          <div className="closing-glyph" aria-hidden="true"><span>G</span></div>
        </section>
      </main>
    </PublicShell>
  );
}
