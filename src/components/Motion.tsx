"use client";

import Lenis from "lenis";
import { useEffect } from "react";
import { mountCity } from "@/lib/city-view";
import { Draggable, Flip, gsap, ScrollTrigger } from "@/lib/gsap";

const LINE = "M0.5 1H31.5";
const WAVE = "M0.5 4.2C4.6 8.9 11.9 8.9 16 4.2L16.4 3.9C20.7 0 27.3 0.2 31.5 4.2";
const PRELOAD = ["hero", "delivery", "bowl-chicken", "kitchen", "table", "pro", "athlete", "family", "chef"];
/** The opening curtain only plays once per visit, not on every return to the home page. */
let introPlayed = false;
/** The hero is pinned, so its measured position is not where it starts: it is always the top of the page. */
const targetOf = (hash: string) => (hash === "#top" || hash === "#hero" ? 0 : hash);
const $$ = (s: string) => gsap.utils.toArray<HTMLElement>(s);

/** Loads the key images and reports the progress from 0 to 100. Never blocks for more than 6 s. */
function preload(onProgress: (p: number) => void) {
  let done = 0;
  const all = PRELOAD.map((name) => new Promise<void>((resolve) => {
    const img = new Image();
    img.onload = img.onerror = () => {
      onProgress(Math.round((++done / PRELOAD.length) * 100));
      resolve();
    };
    img.src = `/images/${name}.webp`;
  }));
  return Promise.race([Promise.all(all), new Promise((r) => setTimeout(r, 6000))]);
}

function markers() {
  const items = $$(".marker");
  const activate = (index: number) =>
    items.forEach((m, i) => {
      m.classList.toggle("is-active", i === index);
      gsap.to(m.querySelector("path"), { morphSVG: i === index ? WAVE : LINE, duration: 0.5, overwrite: true });
    });
  $$("[data-marker]").forEach((section, i) =>
    ScrollTrigger.create({ trigger: section, start: "top 40%", end: "bottom 40%", onEnter: () => activate(i), onLeaveBack: () => activate(Math.max(0, i - 1)) }),
  );
  activate(0);
  ScrollTrigger.create({ trigger: "[data-marker-end]", start: "top 40%", end: "max", toggleActions: "play none none reverse", animation: gsap.to(".markers", { autoAlpha: 0, duration: 0.5 }) });
}

/** Reveal played once on enter and reversed when scrolling back up. */
const reveal = (trigger: string, start: string, animation: gsap.core.Animation) =>
  ScrollTrigger.create({ trigger, start, end: "bottom 40%", toggleActions: "play none none reverse", animation });

function partners(landscape: boolean, city: { set(f: number): void }) {
  const cards = $$(".partners-item");
  const cam = { f: 0 };
  const tl = gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: ".partners-sticky", start: "top top", end: "bottom bottom", scrub: 1.05 } });
  const fly = (f: number, duration: number, at: number) => tl.to(cam, { f, duration, ease: "power1.inOut", onUpdate: () => city.set(cam.f) }, at);
  const swap = (from: number, at: number) => tl.to(cards[from], { autoAlpha: 0, duration: 0.3 }, at).to(cards[from + 1], { autoAlpha: 1, duration: 0.3 }, at + 0.3);
  gsap.set(cards.slice(1), { autoAlpha: 0 });

  fly(1, 1.7, 0.3); fly(2, 2, 3); fly(3, 1.7, 6); fly(4, 1.8, 8.2);
  tl.to(".partners-h2", { yPercent: 100, autoAlpha: 0, duration: 2 }, 0.1);
  if (landscape) {
    tl.from(".partners-card", { xPercent: 150, yPercent: 100, autoAlpha: 0, duration: 2 }, 0)
      .to(".partners-card", { xPercent: 250, duration: 2 }, 3)
      .to(".partners-card", { xPercent: 100, yPercent: 70, duration: 4 }, 6);
  } else {
    tl.from(".partners-card", { y: 100, scale: 0.9, autoAlpha: 0, duration: 1 }, 1.3);
  }
  swap(0, 4); swap(1, 7.3); swap(2, 9.4);
  tl.to({}, { duration: 0.6 }, 10);
}

function quality() {
  gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: ".quality-sticky", start: "top top", end: "bottom bottom", scrub: 1.05 } })
    // The kitchen bag grows and drops until it lines up with the one on the table, then the shot dissolves quickly.
    .fromTo(".quality-img.is-kitchen", { scale: 1, yPercent: 0 }, { scale: 1.36, yPercent: 5.2, duration: 5.2 }, 0)
    .fromTo(".quality-img.is-table", { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.9 }, 4.6)
    .fromTo(".quality-img.is-table", { scale: 1 }, { scale: 1.07, duration: 4.5 }, 5.5)
    .to(".quality-block:nth-child(1)", { y: -60, autoAlpha: 0, duration: 2 }, 1.3)
    .fromTo(".quality-block:nth-child(2)", { y: 60, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 2 }, 7);
}

function sections(landscape: boolean, lenis: Lenis) {
  if (landscape) {
    // Must be measured before the hero is pinned, hence the higher refreshPriority.
    ScrollTrigger.create({
      trigger: ".hero",
      start: "8% top",
      refreshPriority: 11,
      onEnter: (self) => {
        // Only for a normal scroll out of the hero, not a jump further down (scrollbar, End key, reload, menu link).
        if (lenis.isLocked || self.scroll() > innerHeight * 0.7) return;
        // Wait for Lenis to finish its current update, otherwise the wheel scroll overrides this one.
        requestAnimationFrame(() => lenis.scrollTo(".delivered", { duration: 1.2, lock: true }));
      },
    });
    ScrollTrigger.create({ trigger: ".hero", start: "top top", end: "bottom 40%", pin: true, pinSpacing: false, scrub: true, refreshPriority: 10, animation: gsap.to(".hero-inner", { autoAlpha: 0, y: 30, ease: "none" }) });

    // The inline clip grows out of the headline into the full-screen showreel.
    let grow: gsap.core.Timeline | undefined;
    const build = () => {
      grow?.scrollTrigger?.kill();
      grow?.kill();
      gsap.set(".action-target", { clearProps: "all" });
      grow = gsap.timeline({ scrollTrigger: { trigger: ".action-slot", start: "top 50%", endTrigger: ".showreel", end: "top 10%", scrub: 1 } });
      grow.add(Flip.fit(".action-target", ".showreel", { duration: 1, ease: "none" }) as gsap.core.Tween);
    };
    build();
    ScrollTrigger.addEventListener("refreshInit", build);
    // Reverted by the caller, together with the media query context.
    return () => ScrollTrigger.removeEventListener("refreshInit", build);
  }
}

function reveals() {
  const from = (y: number, stagger: number): gsap.TweenVars => ({ autoAlpha: 0, y, stagger, duration: 1.2, ease: "reveal" });
  reveal(".goals", "top bottom", gsap.from(".goal", { y: 150, stagger: 0.08, duration: 1.2, ease: "reveal" }));
  reveal(".goals", "top 40%", gsap.from(".goals-header", { autoAlpha: 0, x: -50, duration: 1.2, ease: "reveal" }));
  reveal(".action-content", "top 80%", gsap.from(".action-content > *", from(30, 0.08)));
  reveal(".join-header", "top 90%", gsap.from(".join-header > *", from(30, 0.05)));
  reveal(".join-slider", "top bottom", gsap.fromTo(".join-item", { autoAlpha: 0, x: 300 }, { autoAlpha: 1, x: 0, stagger: 0.1, ease: "power4.out", duration: 1.5 }));
  reveal(".join", "top 60%", gsap.from(".join-veg", { autoAlpha: 0, z: 300, stagger: { from: "random", each: 0.05 }, ease: "reveal", duration: 1.2 }));
  ScrollTrigger.create({ trigger: ".bowl", start: "bottom 60%", end: "bottom 10%", scrub: true, animation: gsap.to(".bowl", { autoAlpha: 0, ease: "none" }) });
  gsap.to(".action-orbit", { rotation: 360, svgOrigin: "500 500", duration: 60, repeat: -1, ease: "none" });
}

export function Motion() {
  useEffect(() => {
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const lenis = new Lenis({ wheelMultiplier: 0.6, duration: 1, smoothWheel: !reduced });
    const raf = (time: number) => lenis.raf(time * 1000);
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);
    lenis.stop();
    let alive = true;

    const city = mountCity(document.querySelector<HTMLElement>(".partners-canvas")!, !reduced);
    const mm = gsap.matchMedia();
    mm.add({ landscape: "(orientation: landscape)", portrait: "(orientation: portrait)" }, (ctx) => {
      const landscape = Boolean(ctx.conditions?.landscape);
      const off = reduced ? undefined : sections(landscape, lenis);
      partners(landscape, city);
      quality();
      markers();
      if (!reduced) reveals();
      return off;
    });

    // Videos load and play only once they start to enter the screen. Until then the poster image shows.
    const videos = new IntersectionObserver(
      (entries) => entries.forEach(({ target, isIntersecting }) => {
        const video = target as HTMLVideoElement;
        if (isIntersecting) video.play().catch(() => {});
        else video.pause();
      }),
      { rootMargin: "-1% 0px" },
    );
    if (!reduced) document.querySelectorAll(".home video").forEach((v) => videos.observe(v));

    // Draggable reviews and the "Drag" cursor.
    const slider = document.querySelector<HTMLElement>(".join-slider")!;
    const cursor = slider.querySelector<HTMLElement>(".join-cursor")!;
    const [drag] = Draggable.create(".join-track", { type: "x", bounds: slider, inertia: true });
    const x = gsap.quickTo(cursor, "x", { duration: 0.6, ease: "power3" });
    const y = gsap.quickTo(cursor, "y", { duration: 0.6, ease: "power3" });
    const follow = (e: PointerEvent) => {
      const r = slider.getBoundingClientRect();
      x(e.clientX - r.left);
      y(e.clientY - r.top);
    };
    slider.addEventListener("pointermove", follow);

    const onClick = (e: MouseEvent) => {
      const link = (e.target as Element).closest<HTMLAnchorElement>('a[href^="/#"], a[href="#top"]');
      if (!link || e.ctrlKey || e.metaKey || e.shiftKey) return;
      // Handled here and hidden from next/link, which would jump instead of scrolling. The menu closes itself.
      e.preventDefault();
      e.stopPropagation();
      window.dispatchEvent(new Event("closemenu"));
      lenis.start();
      lenis.scrollTo(targetOf(link.hash), { duration: 1.5, lock: true, force: true });
    };
    const onMenu = (e: Event) => ((e as CustomEvent<boolean>).detail ? lenis.stop() : lenis.start());
    window.addEventListener("click", onClick, true);

    const number = document.querySelector(".loader-number")!;
    const intro = gsap.context(() => {});
    preload((p) => {
      if (!alive) return;
      number.textContent = String(p);
      intro.add(() => {
        gsap.to(".loader-fill", { clipPath: `inset(${100 - p}% 0 0 0)`, duration: 0.5, ease: "reveal" });
        gsap.to(".loader-gradient", { opacity: p / 100, duration: 0.5, ease: "none" });
      });
    }).then(() => {
      if (!alive) return;
      ScrollTrigger.refresh();
      window.addEventListener("menu", onMenu);
      intro.add(() => {
        const start = () => {
          introPlayed = true;
          lenis.start();
          if (location.hash.length > 1 && document.querySelector(location.hash)) lenis.scrollTo(targetOf(location.hash), { immediate: true, force: true });
        };
        const tl = gsap.timeline({ defaults: { ease: "loader" }, onComplete: start });
        if (reduced || introPlayed) return void tl.to(".loader", { autoAlpha: 0, duration: 0.25 });
        tl.to(".loader-text span", { autoAlpha: 0, yPercent: 100, stagger: 0.05, duration: 0.6 }, 0.9)
          .to(".loader-apple, .loader-circles, .loader-gradient", { autoAlpha: 0, duration: 0.6 }, 1.1)
          .to(".loader-layer.is-black, .loader-layer.is-orange", { yPercent: 100, duration: 1.3, stagger: 0.03 }, 1.4)
          .from(".nav-side > *, .nav-center > *", { y: -20, autoAlpha: 0, stagger: 0.05, duration: 1.2, clearProps: "all" }, 1.6)
          .from(".hero-tagline, .hero-h1, .hero-stage", { y: 30, autoAlpha: 0, stagger: 0.1, duration: 1.2, clearProps: "all" }, 1.5)
          .from(".hero-bottom > *", { x: -20, autoAlpha: 0, stagger: 0.08, duration: 1.2, clearProps: "all" }, 1.8)
          .from(".marker", { x: 10, autoAlpha: 0, duration: 1.2, stagger: 0.03, clearProps: "transform,opacity,visibility" }, 2.1)
          .set(".loader", { autoAlpha: 0 });
      });
    });

    return () => {
      alive = false;
      window.removeEventListener("menu", onMenu);
      window.removeEventListener("click", onClick, true);
      videos.disconnect();
      slider.removeEventListener("pointermove", follow);
      drag.kill();
      intro.revert();
      mm.revert();
      city.dispose();
      gsap.ticker.remove(raf);
      lenis.destroy();
    };
  }, []);
  return null;
}
