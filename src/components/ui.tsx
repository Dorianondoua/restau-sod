import Link from "next/link";
import { BRAND } from "@/lib/content";

const STRIPES = ["M4 44C24 32 60 30 96 38", "M4 56C22 45 48 45 66 47", "M8 78C32 60 64 58 96 64", "M22 98C38 76 66 70 94 78"];

/** Striped apple. `id` must be unique on the page because of the clip path. */
export function Apple({ id, mono = false }: { id: string; mono?: boolean }) {
  return (
    <svg viewBox="0 0 100 120" aria-hidden="true" className="apple">
      <defs>
        <clipPath id={id}>
          <path d="M50 36C36 26 6 28 5 62c0 28 20 52 34 52 6 0 7-3 12-3s7 3 13 3c14 0 32-24 32-52C96 30 64 26 50 36Z" />
        </clipPath>
      </defs>
      <g clipPath={`url(#${id})`}>
        <rect width="100" height="120" fill={mono ? "#343434" : "var(--orange-deep)"} />
        {STRIPES.map((d) => (
          <path key={d} d={d} fill="none" stroke="var(--bg)" strokeWidth="3.4" />
        ))}
      </g>
      <path d="M52 32c-1-8 3-15 10-19l5 5c-6 3-9 8-9 14Z" fill={mono ? "#343434" : "var(--green)"} />
      <path d="M48 27C32 28 21 19 19 3c17-2 30 6 29 24Z" fill={mono ? "#343434" : "var(--green)"} />
    </svg>
  );
}

export function Logo() {
  return (
    <Link href="/#hero" className="logo" aria-label={`${BRAND.full}, home`}>
      <Apple id="logo-apple" />
      <span>
        {BRAND.a}
        <b>{BRAND.b}</b>
      </span>
    </Link>
  );
}

export function Arrow() {
  return (
    <svg viewBox="0 0 18 12" aria-hidden="true">
      <path d="M1 6h15M11.5 1.5 16 6l-4.5 4.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function Cta({ href, label, clear = false }: { href: string; label: string; clear?: boolean }) {
  return (
    <Link href={href} className={`cta${clear ? " is-clear" : ""}`}>
      <span className="cta-icon">
        <Arrow />
      </span>
      <span className="cta-text">
        <span data-label={label}>{label}</span>
      </span>
    </Link>
  );
}

export function Tag({ label, img }: { label: string; img: string }) {
  return (
    <span className="tag">
      <span className="tag-img">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`/images/${img}.webp`} alt="" width={50} height={40} />
      </span>
      {label}
    </span>
  );
}
