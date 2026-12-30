/* eslint-disable @next/next/no-img-element */
import type { Metadata } from "next";
import { Apple, Cta, Tag } from "@/components/ui";
import "./design-system.css";

export const metadata: Metadata = { title: "Design system" };

const COLORS = [
  ["Background", "--bg", "#0B0B0B"], ["Orange", "--orange", "#F4783E"], ["Orange deep", "--orange-deep", "#DD5F2C"], ["Orange light", "--orange-light", "#FFA783"],
  ["Green", "--green", "#2E7A28"], ["White", "--fg", "#FFFFFF"], ["Line", "--line", "#363535"], ["Glass", "--glass", "White 11%"],
];
const TYPE = [
  ["Display", "--fs-display", 500, "130"], ["H1", "--fs-h1", 700, "100"], ["Title XL", "--fs-xl", 500, "80"], ["Title LG", "--fs-lg", 500, "60"],
  ["Title MD", "--fs-md", 500, "50"], ["Title SM", "--fs-sm", 500, "30"], ["Interface", "--fs-ui", 500, "20"], ["Body", "--fs-body", 400, "18"], ["Note", "--fs-note", 400, "14"],
] as const;
const RADII = [["Large", "--r-lg", "50"], ["Medium", "--r-md", "35"], ["Small", "--r-sm", "20"], ["Pill", "--r-pill", "100"]];
const MOTION = [
  ["Interface", "cubic-bezier(0.625, 0.05, 0, 1)", "0.6 s", "Hover, accordion, menu"],
  ["Reveal", "cubic-bezier(0.6, 0.08, 0.02, 0.99)", "1.2 s", "Section entrances, 0.05 to 0.1 s stagger"],
  ["Loader", "cubic-bezier(0.65, 0.01, 0.05, 0.99)", "1.3 s", "Opening curtain and hero entrance"],
];
const SCROLL = [
  ["Hero", "Pinned, fades and drops 30 px while Delivery slides over it. Snaps to Delivery after 8% of scroll."],
  ["Delivery", "The film loops without a cut and plays only while it is on screen."],
  ["Goals", "Cards rise 150 px, one after the other."],
  ["Partners", "400vh sticky, scrub 1.05. The 3D camera flies to four landmarks and the card follows."],
  ["Meal plans", "Drag, arrow keys, elastic settle over 0.8 s."],
  ["Bowl", "Plates swap with a 90° rotation. The section fades out on exit."],
  ["Kitchen", "The clip in the headline grows to full screen (Flip, scrub 1)."],
  ["Kitchen to table", "200vh sticky. The bag scales up to match the next shot, then the scene dissolves."],
  ["Join", "Vegetables fly in from depth in random order, reviews slide in from 300 px."],
];
const IMAGES = ["hero", "delivery", "kitchen", "table", "bowl-chicken", "bowl-southwest", "pro", "athlete", "family", "chef", "truck", "box", "meal-salmon", "meal-peruvian", "meal-spinach", "meal-shrimp", "meal-tofu", "meal-juice"];

export default function DesignSystem() {
  return (
    <main className="ds">
      <header><div className="ds-apple"><Apple id="ds-apple" /></div><h1>Design system</h1></header>

      <section><h2>Colors</h2><div className="ds-colors">{COLORS.map(([name, token, value]) => <div key={token}><i style={{ background: `var(${token})` }} /><b>{name}</b><code>{token}</code><code>{value}</code></div>)}</div></section>

      <section><h2>Typography</h2><p className="ds-note">Satoshi Variable, 300 to 900. Sizes are for a 1920 px screen and scale with the viewport.</p>
        {TYPE.map(([name, token, weight, px]) => <div className="ds-type" key={token}><code>{name}<br />{px} px, {weight}</code><p style={{ fontSize: `var(${token})`, fontWeight: weight }}>Eat local, eat healthy</p></div>)}</section>

      <section><h2>Components</h2><div className="ds-row"><Cta href="#" label="Get Started" /><Cta href="#" label="Order Now" clear /><span className="pill">Ingredients that matter</span><span className="pill is-dot">Clean Eating</span><Tag label="Grains" img="ing-quinoa" /><Tag label="Fruit" img="ing-apple" /><button className="button">Add to cart</button><button className="button" disabled>Disabled</button></div></section>

      <section><h2>Corner radius</h2><div className="ds-row">{RADII.map(([name, token, px]) => <div className="glass ds-radius" key={token} style={{ borderRadius: `var(${token})` }}>{name}, {px} px</div>)}</div></section>

      <section><h2>Motion</h2>{MOTION.map(([name, ease, time, use]) => <div className="ds-motion" key={name}><b>{name}</b><div><i style={{ animationTimingFunction: ease }} /></div><code>{time}, {ease}</code><span>{use}</span></div>)}</section>

      <section><h2>Scroll choreography</h2><dl className="ds-scroll">{SCROLL.map(([name, text]) => <div key={name}><dt>{name}</dt><dd>{text}</dd></div>)}</dl></section>

      <section><h2>Videos</h2><div className="ds-media">{["hero", "delivery", "showreel"].map((v) => <figure key={v}><video src={`/videos/${v}.mp4`} controls muted loop playsInline preload="metadata" /><figcaption>{v}.mp4</figcaption></figure>)}</div></section>

      <section><h2>Images</h2><div className="ds-media">{IMAGES.map((v) => <figure key={v}><img src={`/images/${v}.webp`} alt="" loading="lazy" /><figcaption>{v}.webp</figcaption></figure>)}</div></section>
    </main>
  );
}
