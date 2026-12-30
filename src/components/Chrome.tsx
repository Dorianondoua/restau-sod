"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { countOf, useCart } from "@/lib/cart";
import { MARKERS, MENU, NAV } from "@/lib/content";
import { Apple, Cta, Logo } from "./ui";

export function Loader() {
  return (
    <div className="loader" role="status" aria-label="Loading">
      <div className="loader-layer is-orange" />
      <div className="loader-layer is-black" />
      <div className="loader-circles" aria-hidden="true">
        <i /><i /><i />
      </div>
      <div className="loader-gradient" />
      <div className="loader-center">
        <div className="loader-apple">
          <Apple id="loader-mono" mono />
          <div className="loader-fill"><Apple id="loader-color" /></div>
        </div>
        <p className="loader-text"><span className="loader-number">0</span><span>%</span></p>
      </div>
    </div>
  );
}

export function Navbar() {
  const [open, setOpen] = useState(false);
  const count = countOf(useCart());
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const close = () => setOpen(false);
    window.addEventListener("keydown", onKey);
    window.addEventListener("closemenu", close);
    document.documentElement.toggleAttribute("data-menu", open);
    window.dispatchEvent(new CustomEvent("menu", { detail: open }));
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("closemenu", close);
    };
  }, [open]);

  return (
    <>
      <header className="navbar">
        <div className="nav-side">
          <Logo />
          <button className="burger" aria-expanded={open} aria-controls="menu" aria-label={open ? "Close menu" : "Open menu"} onClick={() => setOpen(!open)}>
            <i /><i />
          </button>
        </div>
        <nav className="nav-center" aria-label="Main">
          {NAV.map((l) => <Link key={l.label} href={l.href}><span data-label={l.label}>{l.label}</span></Link>)}
        </nav>
        <div className="nav-side is-right">
          <Cta href={count ? "/checkout" : "/menu"} label={count ? `Cart (${count})` : "Order Now"} clear />
        </div>
      </header>
      <div className="menu" id="menu" inert={!open}>
        <ul>
          {MENU.map((l, i) => (
            <li key={l.label} style={{ transitionDelay: open ? `${0.15 + i * 0.05}s` : "0s" }}>
              <Link href={l.href} onClick={() => setOpen(false)}>{l.label}</Link>
            </li>
          ))}
        </ul>
        <p>We are always here<small>hello@example.com</small></p>
      </div>
    </>
  );
}

export function Markers() {
  return (
    <div className="markers" aria-hidden="true">
      {MARKERS.map((m, i) => (
        <div className={`marker${i ? "" : " is-active"}`} key={m}>
          <span>{m}</span>
          <svg viewBox="0 0 32 9"><path d="M0.5 1H31.5" fill="none" stroke="currentColor" /></svg>
        </div>
      ))}
    </div>
  );
}
