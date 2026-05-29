import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { CustomEase } from "gsap/CustomEase";
import { SplitText } from "gsap/SplitText";
import Lenis from "lenis";
import "split-type";

gsap.registerPlugin(ScrollTrigger, SplitText, CustomEase);

// ===== LENIS SMOOTH SCROLL =====
const lenis = new Lenis({
  duration: 1.2,
  easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
  smooth: true,
});

lenis.on("scroll", ScrollTrigger.update);
gsap.ticker.add((time) => {
  lenis.raf(time * 1000);
});
gsap.ticker.lagSmoothing(0);

// ===== CUSTOM EASE FOR PRELOADER =====
CustomEase.create("preloaderEase", "M0,0 C0.4,0 0.2,1 1,1");

// ===== PRELOADER =====
const preloader = document.querySelector(".preloader");
const counterNum = document.querySelector(".counter-num");
const barFill = document.querySelector(".preloader-bar-fill");

const preloaderTL = gsap.timeline({
  onComplete: initPage,
});

// Counter 0 → 100
preloaderTL.to({ val: 0 }, {
  val: 100,
  duration: 2,
  ease: "preloaderEase",
  onUpdate: function () {
    const v = Math.round(this.targets()[0].val);
    counterNum.textContent = v;
    barFill.style.width = v + "%";
  },
});

// Fade out preloader
preloaderTL.to(preloader, {
  yPercent: -100,
  duration: 0.8,
  ease: "power3.inOut",
});

// ===== INIT PAGE (after preloader) =====
function initPage() {
  preloader.style.display = "none";

  // Reveal page wrapper
  gsap.to(".page-wrapper", { opacity: 1, duration: 0.01 });

  // Split the headline
  const split = new SplitText(".hero-title", { types: "words" });

  // Hero reveal timeline
  const heroTL = gsap.timeline({ delay: 0.1 });

  // 1. Fade in RGB layers with stagger
  heroTL.to([".layer.r", ".layer.g", ".layer.b"], {
    opacity: 1,
    duration: 1.2,
    stagger: 0.15,
    ease: "power2.out",
  }, 0);

  // 2. Word-by-word headline reveal
  heroTL.from(".hero-title .word", {
    yPercent: 100,
    opacity: 0,
    stagger: 0.08,
    duration: 0.7,
    ease: "power2.out",
    delay: 0.3,
  }, 0);

  // 3. Subtext reveal
  heroTL.from(".hero-par", {
    y: 30,
    opacity: 0,
    duration: 0.8,
    ease: "power2.out",
    delay: 1.0,
  }, 0);

  // 4. Scroll hint
  heroTL.from(".scroll-hint", {
    opacity: 0,
    y: 20,
    duration: 0.6,
    ease: "power2.out",
  }, 1.2);

  // ===== RGB SCROLL SPLIT (signature effect) =====
  let scrollY = 0;
  let smooth = 0;
  let diff = 0;
  let prev = 0;
  const speed = 300;
  const amount = 30;

  window.addEventListener("scroll", () => {
    scrollY = window.scrollY;
  });

  function rgbLoop(t) {
    const dt = prev ? t - prev : 16;
    prev = t;
    smooth += (scrollY - smooth) * dt / speed;
    diff = scrollY - smooth;

    const center = document.querySelector(".center");
    const r = document.querySelector(".r");
    const g = document.querySelector(".g");
    const b = document.querySelector(".b");

    if (center) center.style.transform = `translateY(${(diff * -2) / amount}px)`;
    if (r) r.style.transform = `translateY(${(diff * 3) / amount}px)`;
    if (g) g.style.transform = `translateY(${(diff * 2) / amount}px)`;
    if (b) b.style.transform = `translateY(${(diff * 1) / amount}px)`;

    requestAnimationFrame(rgbLoop);
  }
  requestAnimationFrame(rgbLoop);

  // ===== SCROLL PIN + SCALE SCRUB =====
  gsap.timeline({
    scrollTrigger: {
      trigger: ".hero",
      start: "top top",
      end: "bottom 20%",
      scrub: 1,
      pin: true,
    },
  })
    .to(".rgb-hover", {
      scale: 0.56,
      duration: 1,
      ease: "none",
    }, 0)
    .to(".grayscaler", {
      opacity: 0,
      duration: 0.7,
      ease: "none",
    }, 0)
    .to(".hero-title", {
      opacity: 0,
      y: -40,
      duration: 0.3,
      ease: "none",
    }, 0.7)
    .to(".hero-par", {
      opacity: 0,
      y: -20,
      duration: 0.2,
      ease: "none",
    }, 0.75)
    .to(".scroll-hint", {
      opacity: 0,
      duration: 0.15,
      ease: "none",
    }, 0.5);
}

// ===== REVEAL SECTIONS ON SCROLL =====
function initSectionReveals() {
  gsap.utils.toArray(".section-inner").forEach((el) => {
    gsap.from(el, {
      y: 60,
      opacity: 0,
      duration: 1,
      ease: "power2.out",
      scrollTrigger: {
        trigger: el,
        start: "top 80%",
        once: true,
      },
    });
  });
}

// Wait for DOM + images
window.addEventListener("load", () => {
  // Preloader handles the init sequence
  // Section reveals kick in independently
  initSectionReveals();
});
