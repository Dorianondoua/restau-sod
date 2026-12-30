import { gsap } from "gsap";
import { CustomEase } from "gsap/CustomEase";
import { Draggable } from "gsap/Draggable";
import { Flip } from "gsap/Flip";
import { InertiaPlugin } from "gsap/InertiaPlugin";
import { MorphSVGPlugin } from "gsap/MorphSVGPlugin";
import { ScrollTrigger } from "gsap/ScrollTrigger";

if (typeof window !== "undefined") {
  gsap.registerPlugin(CustomEase, Draggable, Flip, InertiaPlugin, MorphSVGPlugin, ScrollTrigger);
  CustomEase.create("reveal", "0.6, 0.08, 0.02, 0.99");
  CustomEase.create("loader", "0.65, 0.01, 0.05, 0.99");
}

export { Draggable, Flip, gsap, ScrollTrigger };
