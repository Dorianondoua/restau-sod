/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { BRAND, FLOATING, HERO_TAGS, MENU, PARTNERS, REVIEWS } from "@/lib/content";
import { Arrow, Cta, Tag } from "./ui";

export function Hero() {
  return (
    <section className="hero" id="hero" data-marker>
      <div className="hero-inner">
        <p className="hero-tagline">It&apos;s a Lifestyle</p>
        <h1 className="hero-h1">EAT local, EAT healthy, {BRAND.full}.</h1>
        <div className="hero-stage">
          <video className="hero-video" src="/videos/hero.mp4" poster="/images/hero.webp" muted loop playsInline preload="none" aria-hidden="true" />
          {HERO_TAGS.map((t) => <Tag key={t.label} {...t} />)}
        </div>
        <div className="hero-bottom">
          <div className="hero-pills"><span>Bold</span><span>Fresh</span><span>Tailored</span></div>
          <h2>From Our Kitchen to Your Door</h2>
          <p>Healthy eating made effortless. Fuel your body and free your time.</p>
        </div>
        <Link className="hero-contact" href="/contact">Contact Us</Link>
      </div>
    </section>
  );
}

export function Delivered() {
  return (
    <section className="delivered" id="delivered" data-marker>
      <video className="delivered-video" src="/videos/delivery.mp4" poster="/images/delivery.webp" muted loop playsInline preload="none" aria-hidden="true" />
      <h2 className="h-xl">Homemade Meals, Delivered Daily</h2>
      <div className="glass delivered-card">
        <svg viewBox="0 0 30 30" aria-hidden="true"><path d="M15 28V15M15 17C6 17 2 12 2 5c8 0 13 4 13 12Zm0-4c0-6 4-10 12-10 0 7-4 11-12 11Z" fill="currentColor" stroke="currentColor" /></svg>
        <h3>Fresh, Never Frozen</h3>
        <p>Streamlined deliveries that accommodate YOUR lifestyle.</p>
      </div>
    </section>
  );
}

export function Partners() {
  return (
    <div className="partners-sticky" id="partners" data-marker>
      <section className="partners">
        <div className="partners-canvas" aria-hidden="true" />
        <h2 className="h-xl partners-h2">Reputable partners that {BRAND.full}</h2>
        <div className="glass partners-card">
          {PARTNERS.map((p) => (
            <div className="partners-item" key={p.name}>
              <span className="pill">Partners</span>
              <h3><i style={{ background: p.color }} />{p.name}</h3>
              <p>{p.text}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

export function Action() {
  return (
    <>
      <section className="action" id="kitchen" data-marker>
        <div className="action-bg" aria-hidden="true">
          <svg viewBox="0 0 1000 1000">
            <circle cx="500" cy="500" r="498" fill="#0e0e0e" />
            <circle cx="500" cy="500" r="390" fill="#0c0c0c" stroke="#ffffff0d" />
            <circle cx="500" cy="500" r="222" fill="none" stroke="#ffffff30" strokeDasharray="4 5" />
            <g className="action-orbit">
              {[[334, 353], [715, 440], [390, 693]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="6" fill="var(--orange)" />)}
            </g>
          </svg>
        </div>
        <div className="action-content">
          <span className="pill">Where The Magic Begins</span>
          <h2 className="h-action">Our kitchen</h2>
          <div className="h-action action-line">
            <span>In</span>
            <div className="action-slot">
              <div className="action-target"><video src="/videos/showreel.mp4" poster="/images/chef.webp" muted loop playsInline preload="none" aria-hidden="true" /></div>
            </div>
            <span className="is-orange">Action</span>
          </div>
          <p>Passionate culinary chefs and skilled dietitians, blending expertise with heart. We bring together decades of experience, a shared love for nourishing others, and a deep commitment to our community.</p>
        </div>
      </section>
      <div className="showreel" aria-hidden="true" />
    </>
  );
}

export function Quality() {
  return (
    <div className="quality-sticky" data-marker>
      <section className="quality">
        <img className="quality-img is-kitchen" src="/images/kitchen.webp" alt="Orange delivery bag on a kitchen counter" />
        <img className="quality-img is-table" src="/images/table.webp" alt="The same bag on a dining table" />
        <div className="quality-blocks">
          <div className="quality-block"><span className="pill">Fresh &amp; High Quality Ingredients</span><h2>From our kitchen</h2></div>
          <div className="quality-block"><span className="pill">For An Incredible Healthy Life</span><h2>To your table</h2></div>
        </div>
      </section>
    </div>
  );
}

export function Join() {
  return (
    <section className="join" id="join" data-marker-end>
      <div className="join-floating" aria-hidden="true">
        {FLOATING.map(([name, w, h, top, left, blur], i) => (
          <div key={i} className="join-veg" style={{ width: `${w}rem`, height: `${h}rem`, top: `${top}rem`, left: `${(left / 192) * 100}%`, filter: blur ? `blur(${blur}px)` : undefined }}>
            <img src={`/images/${name}.webp`} alt="" style={{ animationDelay: `${-i * 0.9}s` }} />
          </div>
        ))}
      </div>
      <div className="join-header">
        <h3>It&apos;s a Lifestyle</h3>
        <h2>Are you ready to {BRAND.full}?</h2>
        <p>Customize Your Plan, or Let Us Choose For You.</p>
        <Cta href="/menu" label="Get Started" />
      </div>
      <div className="join-slider">
        <div className="join-track">
          {REVIEWS.map((r, i) => (
            <article className="join-item" key={r.name}>
              <i className={`join-blur is-${i % 4}`} />
              <div className="join-inner"><h4>{r.name}<small>{r.role}</small></h4><p>{r.text}</p></div>
            </article>
          ))}
        </div>
        <span className="join-cursor" aria-hidden="true">Drag <b>⟷</b></span>
      </div>
    </section>
  );
}

export function Footer() {
  return (
    <footer className="footer" id="footer">
      <div className="footer-top">
        <ul>{MENU.map((l) => <li key={l.label}><Link href={l.href}>{l.label}</Link></li>)}</ul>
        <ul className="is-contact"><li>hello@example.com</li><li>+00 000 000 000</li><li>1 Example Street, Your City</li></ul>
        <ul className="is-contact"><li>Facebook</li><li>Instagram</li><li>Tiktok</li></ul>
      </div>
      <div className="footer-bottom">
        <p className="footer-brand">{BRAND.full}</p>
        <a className="footer-up" href="#top" aria-label="Back to top"><Arrow /></a>
        <p className="footer-legal">© {BRAND.full}. All rights reserved</p>
      </div>
    </footer>
  );
}
