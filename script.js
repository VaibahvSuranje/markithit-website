/* =========================================================
   MARKITHIT — MAIN SCRIPT (v2)
   Premium loader + hero entrance, Lenis smooth scroll, GSAP
   scroll reveals, scroll progress bar, cursor glow + dot,
   magnetic buttons, hero mouse parallax, service-card spotlight,
   work-card video-on-hover, animated counters, swipeable
   testimonial slider, portfolio lightbox, mobile menu.
   ========================================================= */

document.documentElement.classList.remove("no-js");

/* ---------------------------------------------------------
   1. LENIS SMOOTH SCROLL
--------------------------------------------------------- */
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
let lenis;

if (!prefersReducedMotion && window.Lenis) {
  lenis = new Lenis({
    duration: 1.15,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
  });

  function raf(time) {
    lenis.raf(time);
    requestAnimationFrame(raf);
  }
  requestAnimationFrame(raf);

  if (window.gsap && window.gsap.ticker) {
    gsap.ticker.add((time) => {
      lenis.raf(time * 1000);
    });
    gsap.ticker.lagSmoothing(0);
  }
}

/* ---------------------------------------------------------
   2. PREMIUM LOADER + HERO ENTRANCE SEQUENCE
   The loader covers first paint (masking any residual FOUC while
   Tailwind's runtime CDN compiles + fonts settle), then fades out
   and plays a deliberate, staggered hero entrance — independent of
   ScrollTrigger, since the hero is already in view on load.
--------------------------------------------------------- */
const loaderEl = document.querySelector("[data-loader]");

function playHeroEntrance() {
  if (window.gsap) {
    gsap.timeline({ defaults: { ease: "power3.out" } })
      .to(".hero-reveal", {
        opacity: 1,
        y: 0,
        duration: 1,
        stagger: 0.12,
      });
    // Draw the hero panel's signature arrow once the entrance begins
    document.querySelectorAll(".hero-arrow-draw path").forEach((path) => {
      const len = path.getTotalLength ? path.getTotalLength() : 200;
      gsap.set(path, { strokeDasharray: len, strokeDashoffset: len });
      gsap.to(path, { strokeDashoffset: 0, duration: 1.1, ease: "power2.out", delay: 0.3 });
    });
  } else {
    document.querySelectorAll(".hero-reveal").forEach((el) => {
      el.style.opacity = 1;
      el.style.transform = "none";
    });
  }
}

function hideLoader() {
  if (!loaderEl) {
    playHeroEntrance();
    return;
  }
  loaderEl.classList.add("is-hidden");
  document.body.style.overflow = "";
  playHeroEntrance();
}

if (loaderEl) {
  document.body.style.overflow = "hidden";
  // Minimum show time so the loader reads as intentional rather than a
  // stutter, but never later than ~1.6s even on a slow connection.
  const minTime = new Promise((resolve) => setTimeout(resolve, 900));
  const pageReady = new Promise((resolve) => {
    if (document.readyState === "complete") resolve();
    else window.addEventListener("load", () => resolve(), { once: true });
  });
  Promise.all([minTime, pageReady]).then(hideLoader);
  // Absolute safety net — matches the CSS animation fallback, ensures
  // the loader can never trap the page even if the above logic fails.
  setTimeout(hideLoader, 3500);
} else {
  playHeroEntrance();
}

/* ---------------------------------------------------------
   3. GSAP + SCROLLTRIGGER SETUP
--------------------------------------------------------- */
if (window.gsap && window.ScrollTrigger) {
  gsap.registerPlugin(ScrollTrigger);

  if (lenis) {
    lenis.on("scroll", ScrollTrigger.update);
  }

  // Generic fade-up reveals (hero is excluded — it runs its own
  // loader-synced entrance timeline above)
  gsap.utils.toArray(".reveal").forEach((el) => {
    gsap.to(el, {
      opacity: 1,
      y: 0,
      duration: 1.1,
      ease: "power3.out",
      scrollTrigger: {
        trigger: el,
        start: "top 88%",
        once: true,
      },
    });
  });

  // Staggered groups (cards, list items)
  gsap.utils.toArray("[data-stagger]").forEach((group) => {
    const items = group.querySelectorAll("[data-stagger-item]");
    gsap.to(items, {
      opacity: 1,
      y: 0,
      duration: 0.9,
      ease: "power3.out",
      stagger: 0.12,
      scrollTrigger: {
        trigger: group,
        start: "top 85%",
        once: true,
      },
    });
  });

  // Hero parallax layers
  gsap.utils.toArray("[data-parallax]").forEach((el) => {
    const speed = parseFloat(el.dataset.parallax) || 0.3;
    gsap.to(el, {
      yPercent: speed * 100,
      ease: "none",
      scrollTrigger: {
        trigger: el.closest("section") || el,
        start: "top bottom",
        end: "bottom top",
        scrub: true,
      },
    });
  });

  // Arrow path draw-on-scroll (signature motif)
  gsap.utils.toArray(".arrow-path").forEach((path) => {
    const length = path.getTotalLength();
    gsap.set(path, { strokeDasharray: length, strokeDashoffset: length });
    gsap.to(path, {
      strokeDashoffset: 0,
      ease: "none",
      scrollTrigger: {
        trigger: path.closest("svg"),
        start: "top 90%",
        end: "bottom 60%",
        scrub: true,
      },
    });
  });

  // Section headline mask reveal
  gsap.utils.toArray("[data-headline]").forEach((el) => {
    gsap.from(el, {
      yPercent: 100,
      duration: 1.1,
      ease: "power4.out",
      scrollTrigger: {
        trigger: el,
        start: "top 90%",
        once: true,
      },
    });
  });
}

/* ---------------------------------------------------------
   4. NAV BAR — solidify on scroll + scroll progress + mobile menu
--------------------------------------------------------- */
const navBar = document.querySelector("[data-nav]");
const progressBar = document.querySelector("[data-scroll-progress]");
const toggleNavState = () => {
  if (navBar) {
    navBar.classList.toggle("is-scrolled", window.scrollY > 40);
  }
  if (progressBar) {
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? (window.scrollY / docHeight) * 100 : 0;
    progressBar.style.width = pct + "%";
  }
};
toggleNavState();
window.addEventListener("scroll", toggleNavState, { passive: true });

const menuBtn = document.querySelector("[data-menu-toggle]");
const mobileMenu = document.querySelector("[data-mobile-menu]");
if (menuBtn && mobileMenu) {
  menuBtn.addEventListener("click", () => {
    const isOpen = mobileMenu.classList.toggle("is-open");
    menuBtn.setAttribute("aria-expanded", isOpen ? "true" : "false");
    document.body.style.overflow = isOpen ? "hidden" : "";
  });
  mobileMenu.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      mobileMenu.classList.remove("is-open");
      document.body.style.overflow = "";
    });
  });
}

/* ---------------------------------------------------------
   5. CURSOR GLOW + PRECISE DOT (desktop only, respects reduced motion)
--------------------------------------------------------- */
const isFinePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

if (!prefersReducedMotion && isFinePointer) {
  const glow = document.createElement("div");
  glow.className = "cursor-glow";
  document.body.appendChild(glow);

  const dot = document.createElement("div");
  dot.className = "cursor-dot";
  document.body.appendChild(dot);

  let mouseX = window.innerWidth / 2;
  let mouseY = window.innerHeight / 2;
  let glowX = mouseX;
  let glowY = mouseY;

  window.addEventListener("mousemove", (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    dot.style.transform = `translate(${mouseX}px, ${mouseY}px) translate(-50%, -50%)`;
  });

  // Grow the dot into a ring over anything clickable, for a tactile
  // "this is interactive" cue.
  document.querySelectorAll("a, button, [data-lightbox-trigger]").forEach((el) => {
    el.addEventListener("mouseenter", () => dot.classList.add("is-active"));
    el.addEventListener("mouseleave", () => dot.classList.remove("is-active"));
  });

  function animateGlow() {
    glowX += (mouseX - glowX) * 0.12;
    glowY += (mouseY - glowY) * 0.12;
    glow.style.transform = `translate(${glowX}px, ${glowY}px) translate(-50%, -50%)`;
    requestAnimationFrame(animateGlow);
  }
  animateGlow();
}

/* ---------------------------------------------------------
   6. MAGNETIC BUTTONS
--------------------------------------------------------- */
if (!prefersReducedMotion && isFinePointer) {
  document.querySelectorAll(".magnetic").forEach((el) => {
    const strength = 22;
    el.addEventListener("mousemove", (e) => {
      const rect = el.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;
      el.style.transform = `translate(${(x / rect.width) * strength}px, ${(y / rect.height) * strength}px)`;
    });
    el.addEventListener("mouseleave", () => {
      el.style.transform = "translate(0, 0)";
    });
  });
}

/* ---------------------------------------------------------
   7. HERO MOUSE PARALLAX
   Subtle depth on the hero visual panel and its watermark arrow,
   following pointer position. Skipped entirely on touch devices
   and when reduced motion is requested.
--------------------------------------------------------- */
if (!prefersReducedMotion && isFinePointer) {
  const heroSection = document.querySelector("#home");
  const parallaxLayers = document.querySelectorAll("[data-hero-parallax]");
  if (heroSection && parallaxLayers.length) {
    heroSection.addEventListener("mousemove", (e) => {
      const rect = heroSection.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width - 0.5;
      const py = (e.clientY - rect.top) / rect.height - 0.5;
      parallaxLayers.forEach((layer) => {
        const depth = parseFloat(layer.dataset.heroParallax) || 10;
        layer.style.transform = `translate(${px * depth}px, ${py * depth}px)`;
      });
    });
    heroSection.addEventListener("mouseleave", () => {
      parallaxLayers.forEach((layer) => {
        layer.style.transform = "translate(0, 0)";
      });
    });
  }
}

/* ---------------------------------------------------------
   8. SERVICE CARD SPOTLIGHT
   Tracks pointer position per-card via CSS custom properties,
   read by the radial-gradient in .service-card::before.
--------------------------------------------------------- */
if (isFinePointer) {
  document.querySelectorAll(".service-card").forEach((card) => {
    card.addEventListener("mousemove", (e) => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty("--spot-x", `${e.clientX - rect.left}px`);
      card.style.setProperty("--spot-y", `${e.clientY - rect.top}px`);
    });
  });
}

/* ---------------------------------------------------------
   8b. HERO SHOWREEL (optional)
   If a real <source src> has been added to #hero-video, fade it in
   once it can play. With no source, the element does nothing and
   the gradient/mesh-glow background beneath it simply shows through.
--------------------------------------------------------- */
(function heroVideo() {
  const video = document.getElementById("hero-video");
  if (!video || !video.querySelector("source[src]")) return;
  video.addEventListener("canplay", () => {
    video.style.opacity = "1";
  });
})();

/* ---------------------------------------------------------
   9. WORK CARD VIDEO-ON-HOVER
   Plays a looping preview video on hover/focus if a real <video
   src> has been supplied; otherwise the existing gradient
   treatment simply stays visible underneath (progressive
   enhancement — safe to leave empty until real footage is added).
--------------------------------------------------------- */
document.querySelectorAll(".work-card").forEach((card) => {
  const video = card.querySelector("video");
  if (!video || !video.querySelector("source[src]")) return;

  video.addEventListener("canplay", () => video.classList.add("is-ready"), { once: true });

  const play = () => video.play().catch(() => {});
  const pause = () => {
    video.pause();
    video.currentTime = 0;
  };

  card.addEventListener("mouseenter", play);
  card.addEventListener("mouseleave", pause);
  card.addEventListener("focus", play);
  card.addEventListener("blur", pause);
});

/* ---------------------------------------------------------
   10. ANIMATED COUNTERS (Results section)
   Hardened against ever getting permanently stuck at "0": a low
   intersection threshold + generous rootMargin means the count-up
   starts as soon as the number is nearly in view, and a hard
   fallback guarantees every counter reaches its final value even
   if the observer never fires (e.g. on an unusually short viewport).
--------------------------------------------------------- */
const counters = document.querySelectorAll("[data-counter]");
if (counters.length) {
  const doneCounters = new WeakSet();

  const runCounter = (el) => {
    if (doneCounters.has(el)) return;
    doneCounters.add(el);
    const target = parseFloat(el.dataset.counter);
    const suffix = el.dataset.suffix || "";
    const decimals = el.dataset.decimals ? parseInt(el.dataset.decimals, 10) : 0;
    const obj = { val: 0 };
    if (window.gsap) {
      gsap.to(obj, {
        val: target,
        duration: 2,
        ease: "power2.out",
        onUpdate: () => {
          el.textContent = obj.val.toFixed(decimals) + suffix;
        },
      });
    } else {
      el.textContent = target.toFixed(decimals) + suffix;
    }
  };

  const counterObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          runCounter(entry.target);
          counterObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.2, rootMargin: "0px 0px -10% 0px" }
  );
  counters.forEach((c) => counterObserver.observe(c));

  // Hard fallback: if a counter's section was already scrolled past
  // (or the observer environment behaves unexpectedly), make sure every
  // counter still resolves to its real value a few seconds after load.
  setTimeout(() => counters.forEach(runCounter), 4000);
}

/* ---------------------------------------------------------
   11. TESTIMONIAL SLIDER — dots, autoplay, swipe + keyboard
--------------------------------------------------------- */
(function testimonialSlider() {
  const track = document.querySelector("[data-testi-track]");
  if (!track) return;
  const wrap = track.closest("[data-testi-wrap]") || track.parentElement;
  const slides = track.querySelectorAll(".testi-slide");
  const dotsWrap = document.querySelector("[data-testi-dots]");
  const prevBtn = document.querySelector("[data-testi-prev]");
  const nextBtn = document.querySelector("[data-testi-next]");
  let index = 0;
  let autoTimer;

  slides.forEach((_, i) => {
    const dot = document.createElement("button");
    dot.className = "testi-dot" + (i === 0 ? " is-active" : "");
    dot.setAttribute("aria-label", `Show testimonial ${i + 1}`);
    dot.addEventListener("click", () => goTo(i));
    dotsWrap.appendChild(dot);
  });

  function update() {
    track.style.transform = `translateX(-${index * 100}%)`;
    dotsWrap.querySelectorAll(".testi-dot").forEach((d, i) => {
      d.classList.toggle("is-active", i === index);
    });
  }

  function goTo(i) {
    index = (i + slides.length) % slides.length;
    update();
    restartAuto();
  }

  function restartAuto() {
    clearInterval(autoTimer);
    autoTimer = setInterval(() => goTo(index + 1), 6000);
  }

  prevBtn && prevBtn.addEventListener("click", () => goTo(index - 1));
  nextBtn && nextBtn.addEventListener("click", () => goTo(index + 1));

  // Keyboard navigation when the slider region has focus
  if (wrap) {
    wrap.setAttribute("tabindex", "0");
    wrap.addEventListener("keydown", (e) => {
      if (e.key === "ArrowLeft") goTo(index - 1);
      if (e.key === "ArrowRight") goTo(index + 1);
    });
  }

  // Drag / swipe support (mouse + touch via Pointer Events)
  let startX = 0;
  let dragging = false;
  const dragThreshold = 40;

  track.addEventListener("pointerdown", (e) => {
    dragging = true;
    startX = e.clientX;
    clearInterval(autoTimer);
    track.setPointerCapture(e.pointerId);
  });
  track.addEventListener("pointerup", (e) => {
    if (!dragging) return;
    dragging = false;
    const delta = e.clientX - startX;
    if (delta > dragThreshold) goTo(index - 1);
    else if (delta < -dragThreshold) goTo(index + 1);
    else restartAuto();
  });
  track.addEventListener("pointercancel", () => {
    dragging = false;
    restartAuto();
  });

  update();
  restartAuto();
})();

/* ---------------------------------------------------------
   12. PORTFOLIO LIGHTBOX
--------------------------------------------------------- */
(function lightbox() {
  const triggers = document.querySelectorAll("[data-lightbox-trigger]");
  const lb = document.querySelector("[data-lightbox]");
  if (!triggers.length || !lb) return;

  const titleEl = lb.querySelector("[data-lightbox-title]");
  const tagsEl = lb.querySelector("[data-lightbox-tags]");
  const descEl = lb.querySelector("[data-lightbox-desc]");
  const mediaEl = lb.querySelector("[data-lightbox-media]");
  const closeBtn = lb.querySelector("[data-lightbox-close]");

  function open(trigger) {
    titleEl.textContent = trigger.dataset.title || "";
    descEl.textContent = trigger.dataset.desc || "";
    tagsEl.innerHTML = "";
    (trigger.dataset.tags || "")
      .split(",")
      .filter(Boolean)
      .forEach((tag) => {
        const span = document.createElement("span");
        span.className = "work-tag";
        span.textContent = tag.trim();
        tagsEl.appendChild(span);
      });
    mediaEl.style.background = trigger.dataset.gradient || "var(--mk-charcoal-soft)";
    lb.classList.add("is-open");
    document.body.style.overflow = "hidden";
  }

  function close() {
    lb.classList.remove("is-open");
    document.body.style.overflow = "";
  }

  triggers.forEach((t) => t.addEventListener("click", () => open(t)));
  closeBtn && closeBtn.addEventListener("click", close);
  lb.addEventListener("click", (e) => {
    if (e.target === lb) close();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") close();
  });
})();

/* ---------------------------------------------------------
   13. CURRENT YEAR IN FOOTER
--------------------------------------------------------- */
const yearEl = document.querySelector("[data-year]");
if (yearEl) yearEl.textContent = new Date().getFullYear();
