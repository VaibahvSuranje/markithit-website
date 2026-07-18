# MarkItHit — Official Website

A premium, motion-rich one-page site for MarkItHit, built to drive WhatsApp inquiries, Google Meet bookings, and portfolio views — not blog traffic.

## Version 2.0 — what changed and why

**The nav-flash bug, fixed at the root.** The site uses the Tailwind Play CDN (compiles utility classes with JS, after first paint — that's what makes a zero-build GitHub Pages deploy possible). The tradeoff is that anything whose visibility depended *only* on a Tailwind class like `hidden md:flex` could flash unstyled for a frame before Tailwind's runtime script finished — which is exactly what caused the nav links to flash above the hero on load. Fixed by moving the critical show/hide rules (`.nav-desktop-links`, `.nav-cta-desktop`, `.nav-toggle-mobile`) into `style.css`, a normal render-blocking stylesheet, so correct layout is guaranteed from the very first frame regardless of Tailwind's timing. The full-screen mobile menu still only ever opens when the hamburger is tapped.

**Premium loader.** A short branded loading sequence (the growth arrow drawing itself, then the wordmark fading in) now covers first paint, then hands off into a deliberate staggered hero entrance. It's built with a hard safety net: even if JavaScript fails entirely, a pure-CSS timeout forces the loader out of the way after 4 seconds, and a `<noscript>` rule hides it instantly for no-JS visitors — so it can never trap the page the way the old nav bug did.

**Hero.** Mouse-parallax on the visual panel and background arrow, the panel's arrow drawing itself in on load, a showreel-ready `<video>` element (currently empty/invisible — add a real `<source src>` and it fades in over the gradient automatically), and a staggered fade-in sequence timed to the loader.

**Services.** Each card now has a cursor-follow spotlight glow, a small icon badge that rotates in on hover, an index number (01–05), and a yellow underline that draws in on hover.

**Featured Work.** Rebuilt as case-study cards: each has a hidden `<video>` slot that plays on hover once you add a real file (falls back to the current gradient treatment until then — nothing to change in the code later), animated titles/CTA arrows on hover, index numbers, and a category eyebrow per project.

**Results.** Reordered to lead with "100+ Projects Delivered," and the counters were hardened so they can never get stuck at 0 — lower intersection threshold, generous margin, and a hard 4-second fallback that resolves every counter to its real value regardless of viewport quirks.

**Testimonials.** Added star ratings, initials-avatar badges, and a company/industry line per quote, plus swipe (touch/mouse drag) and arrow-key navigation. Note: the five testimonials are still realistic placeholder quotes (not your real clients' words) — swap in real quotes once you have client approval to publish them (see "personalize before launch" below).

**About.** The corner watermark arrow now draws itself in on scroll, and the heading uses a proper text-mask reveal.

**Final CTA.** Reordered so "Book Free Strategy Call" is the primary (filled) button with a subtle pulse ring, WhatsApp is secondary, and added an urgency line beneath.

**Footer.** Quick links now share the same underline-draw hover as the main nav; social icons lift slightly on hover.

**Throughout.** A thin scroll-progress bar under the nav, a precise cursor dot alongside the existing glow (grows into a ring over anything clickable), and the signature growth-arrow motif now draws itself in consistently everywhere it appears (hero, about, footer) rather than only in one spot.

None of this changes the black/yellow branding, typography, section order, or content — it's the same site, refined.

## Tech stack

- HTML5, semantic and accessible
- Tailwind CSS via the Play CDN (no build step — safe for GitHub Pages)
- Vanilla JavaScript
- GSAP + ScrollTrigger for scroll reveals and the animated growth-arrow motif
- Lenis for smooth scrolling
- Fully responsive, mobile-first, lazy-loading images, reduced-motion support

## File structure

```
index.html            → the entire site (all 10 sections)
css/style.css          → design tokens + custom components not covered by Tailwind utilities
js/script.js           → Lenis, GSAP reveals, cursor glow, magnetic buttons, counters,
                          testimonial slider, portfolio lightbox, mobile menu
assets/logo/           → logo-white.png (dark backgrounds), logo-black.png (light backgrounds)
assets/img/            → grain.png (subtle background texture)
```

## What to personalize before launch

1. **WhatsApp number** — search `910000000000` in `index.html` and replace with your real number (used in the nav, hero, services CTA card, final contact section, and footer).
2. **Email / phone** — update in the footer (`hello@markithit.online`, `+91 00000 00000`).
3. **Strategy call / Google Meet link** — the "Book Free Strategy Call" and "Book Google Meet"-style buttons currently point to a generic Google Calendar appointments URL; replace with your real booking page link (search `calendar.google.com/calendar/appointments`).
4. **Hero showreel** — there's already a `<video id="hero-video">` in the hero with a commented-out `<source>` tag. Uncomment it and point `src` at your real footage (e.g. `assets/video/hero-showreel.mp4`) and it fades in over the gradient automatically — no other code changes needed.
5. **Portfolio preview videos** — each Featured Work card already has a hidden `<video>` with a commented-out `<source>` (search `assets/video/` in `index.html`). Uncomment and point it at a real clip and it will autoplay on hover; leave it as-is and the current designed gradient placeholder keeps showing.
6. **Testimonials** — the five testimonials (including the company names like "Northfield Foods" and "Bluewave Travels") are realistic placeholder quotes, deliberately not attributed to your real named clients. Swap in real client quotes, names, and companies once you have permission to publish them.
7. **Social links** — the footer Instagram/LinkedIn/Facebook/YouTube icons currently link to `#`; update `href` values to your real profiles.

## Deploying to GitHub Pages with your domain (markithit.online)

1. Create a new GitHub repository (e.g. `markithit-website`).
2. Push these files to the repository root (or to a `docs/` folder — either works, you'll pick this in step 4):
   ```bash
   git init
   git add .
   git commit -m "Launch MarkItHit website"
   git branch -M main
   git remote add origin https://github.com/YOUR_USERNAME/markithit-website.git
   git push -u origin main
   ```
3. In the repo, add a file named `CNAME` (no extension) containing exactly:
   ```
   markithit.online
   ```
4. Go to **Settings → Pages** in your GitHub repo. Under "Build and deployment", set the source branch to `main` (and folder `/root` or `/docs`, matching where you placed the files).
5. At your domain registrar, point your domain to GitHub Pages:
   - Add an **A record** for the root domain (`@`) pointing to GitHub's IPs:
     `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`
   - Add a **CNAME record** for `www` pointing to `YOUR_USERNAME.github.io`
6. Back in **Settings → Pages**, enter `markithit.online` as your custom domain and enable **Enforce HTTPS** once it becomes available (can take a few minutes to a few hours).

That's it — no build process, no server, no dependencies to install. The site is production-ready as-is.

## Performance notes

- All animation and library code is loaded from CDNs and deferred at the bottom of the page so it never blocks first paint.
- Reduced-motion preference is respected throughout (Lenis, cursor glow, and magnetic buttons all disable themselves automatically).
- Swap in compressed, appropriately-sized real images/video for the portfolio and hero once available — that's the main lever left for Lighthouse performance once real media is added.
