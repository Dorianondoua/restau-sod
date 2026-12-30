"use client";
/* eslint-disable @next/next/no-img-element */

import { useEffect, useRef, useState } from "react";
import { BOWLS, GOALS, PROFILES } from "@/lib/content";
import { Draggable, gsap } from "@/lib/gsap";
import { Arrow, Cta, Tag } from "./ui";

/** Dumbbell, heart and scale, one per goal. */
const GOAL_ICONS = [
  "M2 9v6M5 6v12M8.5 4.5v15M15.5 4.5v15M19 6v12M22 9v6M8.5 12h7",
  "M12 20S3 14.5 3 8.5A4.6 4.6 0 0 1 12 7a4.6 4.6 0 0 1 9 1.5C21 14.5 12 20 12 20Z",
  "M6 3h12a3 3 0 0 1 3 3v12a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3ZM7.5 10a5.5 5.5 0 0 1 9 0l-2.5 1.800h-4ZM12 10.5l1-2.200",
];

export function Goals() {
  const [active, setActive] = useState(2);
  return (
    <section className="goals" id="goals" data-marker>
      <div className="goals-header">
        <h2>Whatever Your Goal</h2>
        <p>High quality meals for ANY lifestyle</p>
      </div>
      <div className="goals-list">
        {GOALS.map((g, i) => (
          <div className={`goal${i === active ? " is-active" : ""}`} key={g.title}>
            <div className="goal-inner">
              <button className="goal-top" aria-expanded={i === active} onClick={() => setActive(i)}>
                <span className="goal-title"><svg viewBox="0 0 24 24" aria-hidden="true"><path d={GOAL_ICONS[i]} /></svg>{g.title}</span>
                <span className="goal-ring" aria-hidden="true">
                  <svg viewBox="0 0 80 80"><circle cx="40" cy="40" r="37" /><circle cx="40" cy="40" r="37" pathLength={100} strokeDasharray={`${g.percent} 100`} /></svg>
                  {g.percent}%
                </span>
                <span className="pill is-dot">{g.tag}</span>
              </button>
              <div className="goal-body" inert={i !== active}>
                <div>
                  <div className="goal-kcal">
                    <p>Your Kcal now<strong>{g.now}</strong></p>
                    <p>Your ideal Kcal<strong>{g.ideal}</strong></p>
                  </div>
                  <div className="goal-bar"><i style={{ width: `${Math.max(20, g.percent * 0.86)}%` }} /></div>
                  <div className="goal-info">
                    <dl>
                      {["Breakfast", "Lunch", "Dinner"].map((m, k) => <div key={m}><dt>{m}</dt><dd>{g.meals[k]}</dd></div>)}
                    </dl>
                    {g.images.map((src) => <img key={src} src={`/images/${src}.webp`} alt="" loading="lazy" />)}
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

const CARDS = [...PROFILES, ...PROFILES];

function cardState(i: number, active: number) {
  const n = CARDS.length;
  let d = (((i - active) % n) + n) % n;
  if (d > n / 2) d -= n;
  if (d === 0) return { xPercent: 0, yPercent: 0, scale: 1, opacity: 1, zIndex: 5 };
  const dir = Math.sign(d);
  if (Math.abs(d) === 1) return { xPercent: 56 * dir, yPercent: 1, scale: 0.8, opacity: 1, zIndex: 4 };
  return { xPercent: 100 * dir, yPercent: 5, scale: Math.abs(d) === 2 ? 0.7 : 0.6, opacity: 0, zIndex: 2 };
}

export function Design() {
  const root = useRef<HTMLDivElement>(null);
  const dragger = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const activeRef = useRef(0);

  useEffect(() => {
    activeRef.current = active;
    root.current?.querySelectorAll(".flick").forEach((el, i) => {
      const { zIndex, ...to } = cardState(i, active);
      gsap.set(el, { zIndex });
      gsap.to(el, { ...to, duration: 0.8, ease: "elastic.out(1, 1)", overwrite: true });
    });
  }, [active]);

  useEffect(() => {
    const el = dragger.current!;
    const cards = [...root.current!.querySelectorAll(".flick")];
    const n = CARDS.length;
    const [drag] = Draggable.create(el, {
      type: "x",
      onDrag() {
        const raw = this.x / root.current!.offsetWidth;
        const p = Math.min(1, Math.abs(raw) * 1.6);
        const next = activeRef.current + (raw > 0 ? -1 : 1);
        cards.forEach((c, i) => {
          const a = cardState(i, activeRef.current);
          const b = cardState(i, next);
          const mix = (k: "xPercent" | "yPercent" | "scale" | "opacity") => a[k] + (b[k] - a[k]) * p;
          gsap.set(c, { xPercent: mix("xPercent"), yPercent: mix("yPercent"), scale: mix("scale"), opacity: mix("opacity") });
        });
      },
      onRelease() {
        const step = this.x > 30 ? -1 : this.x < -30 ? 1 : 0;
        gsap.set(el, { x: 0 });
        if (step) setActive((v) => (v + step + n) % n);
        else cards.forEach((c, i) => gsap.to(c, { ...cardState(i, activeRef.current), duration: 0.4 }));
      },
    });
    return () => void drag.kill();
  }, []);

  const move = (step: number) => setActive((v) => (v + step + CARDS.length) % CARDS.length);
  return (
    <section className="design" data-marker>
      <div className="flicks" ref={root} role="group" aria-label="Meal plans" tabIndex={0} onKeyDown={(e) => { if (e.key === "ArrowRight") move(1); if (e.key === "ArrowLeft") move(-1); }}>
        {CARDS.map((c, i) => (
          <article key={i} className={`flick${i === active ? " is-active" : ""}`} inert={i !== active}>
            <div className="flick-media">
              <img src={`/images/${c.img}.webp`} alt="" draggable={false} />
              <div className="flick-info"><h3>{c.title}</h3><p>{c.text}</p><Cta href="/menu" label="View Meals" /></div>
            </div>
          </article>
        ))}
        <div className="flick-dragger" ref={dragger} />
      </div>
      <h2 className="h-xl">Designed for Your Taste,<br /> Built for Your Day.</h2>
    </section>
  );
}

export function Bowl() {
  const [{ active, dir }, set] = useState({ active: 0, dir: 1 });
  const go = (step: number) => set((s) => ({ active: (s.active + step + BOWLS.length) % BOWLS.length, dir: step }));
  return (
    <section className="bowl" id="bowl" data-marker>
      <div className="bowl-ring" aria-hidden="true" />
      <div className="bowl-header">
        <span className="pill">Ingredients that matter</span>
        <div className="stack" aria-live="polite">
          {BOWLS.map((b, i) => <h2 key={b.img} className={i === active ? "is-active" : ""} aria-hidden={i !== active}>{b.title}</h2>)}
        </div>
      </div>
      <div className="bowl-plate stack">
        {BOWLS.map((b, i) => (
          <img key={b.img} src={`/images/${b.img}.webp`} alt={b.title} className={i === active ? "is-active" : ""} style={i === active ? undefined : { transform: `rotate(${90 * dir}deg)` }} />
        ))}
      </div>
      {(["left", "right"] as const).map((side) => (
        <div className={`bowl-tags is-${side} stack`} key={side}>
          {BOWLS.map((b, i) => (
            <div key={b.img} className={i === active ? "is-active" : ""} aria-hidden={i !== active}>
              {b[side].map(([label, img]) => <Tag key={label} label={label} img={img} />)}
            </div>
          ))}
        </div>
      ))}
      <div className="bowl-nav">
        <button aria-label="Previous bowl" onClick={() => go(-1)}><Arrow /></button>
        <button aria-label="Next bowl" onClick={() => go(1)}><Arrow /></button>
      </div>
    </section>
  );
}
