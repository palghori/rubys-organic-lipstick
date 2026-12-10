# Ruby’s Organic — 3D Black Friday Lip Lab

A scroll-driven 3D concept flagship website for **Ruby’s Organic**, built with **Vite**, **Three.js**, **GSAP (ScrollTrigger)**, and **Lenis** smooth scrolling. Every 3D lipstick, pedestal, glossy ribbon, and rose petal is generated procedurally in WebGL—paired with editorial portraits, custom ambient Web Audio, and 9 shade-synced vertical video reels.

---

## Tech Stack

- **Bundler & Dev Server:** [Vite](https://vite.dev/)
- **3D Graphics:** [Three.js](https://threejs.org/) (`MeshPhysicalMaterial` clearcoat lacquer, `PMREMGenerator` studio environment reflections, `LatheGeometry`, `InstancedMesh` petals, flattened `TubeGeometry` ribbon)
- **Scroll & Motion:** [GSAP](https://gsap.com/) (`ScrollTrigger`) + [Lenis](https://lenis.darkroom.engineering/)
- **Audio:** Custom Web Audio API ambient instrumental synthesizer (`src/audio/ambient.js`)
- **Typography & Palette:** *Bodoni Moda* + *Inter* on a ruby (`#b0102a`), deep wine (`#2a0713`), rose-gold (`#d9a08c`), and cream (`#f6e9e4`) palette

---

## Sections & Interactive Features

1. **Liquid Curtain Preloader** — Animated WebGL-inspired liquid shader curtain that drains cleanly into the fixed navigation bar.
2. **Sale Hero (`#top`)** — Spot-lit Black Friday lightboxes, tiered rose-gold & wine 3D pedestals, fanned 3D lipsticks across 8 shades, INR Black Friday pricing (`₹2,500` → `₹1,750`), keyboard navigation (`←` / `→`), prev/next arrows, and horizontal drag/swipe support.
3. **Inside: Four Chapters (`#inside`)** — Pinned scroll choreography (`01 The Case`, `02 The Twist`, `03 The Formula`, `04 The Finish`) with cap lift, bullet twist, rose-gold architectural arch, 3D→2D projected hotspot leader lines (`MAGNETIC CLICK`, `LACQUER`, `WEIGHTED BASE`), and orbiting formula ingredient callouts.
4. **Ribbon Swirl (`#swirl`)** — Glossy S-shaped ribbon that pours from top to bottom via geometry `drawRange` while swirling `InstancedMesh` 3D rose petals orbit the lipstick.
5. **Worn by *muses* (`#muse`)** — 10-card curved 3D portrait carousel featuring editorial beauty photography matched to each card's lipstick shade, auto-drift with pause-on-hover, drag/flick inertia, and quick `ADD +` actions.
6. **Feel the *velvet* (`#film`)** — Gold-bracketed widescreen campaign stage with live animated liquid-silk canvas, drifting portrait columns, and a soothing ambient felt-piano/pad instrumental sound toggle (`Sound off` / `Sound on`).
7. **The Swatch Bar (`#shop`)** — Horizontal snap carousel of all 8 shades featuring 3D pointer-tilt cards, floating props, hydration/pigment/shine/wear meters, and shade-matched lipsticks.
8. **Lip Reels & Story Viewer (`#reels`)** — 9 vertical `9:16` MP4 video reels in a 3D coverflow strip, opening into a full-screen Instagram-stories-style viewer with progress bars, hold-to-pause, tap-to-skip, swipe-down-to-close, and synced ambient audio.
9. **Interactive Shade Finder (`#finder`)** — Layered SVG lip try-on with smooth color transitions across 6 skin tones and 8 lipstick shades, plus a **See it in 3D** button that spins that shade back to the Hero stage.
10. **The Edit (`#edit`)** — Container-query (`cqw`) studio still life showcasing the top 7 winter shades on staggered cream pedestals with botanical branches and hover detail cards.
11. **Shopping Bag Drawer (`#bd`)** — Live item badge count, quantity controls, automatic 30% Black Friday savings breakdown, and demo checkout confirmation.

---

## Shade Catalog

| No. | Shade | Finish | Hex | Key Notes |
|---|---|---|---|---|
| 01 | **Ruby Rite** | Satin | `#b0102a` | Blue-red pigment · Jojoba |
| 02 | **Wine Hour** | Matte | `#6e1230` | Blackcurrant · Vitamin E |
| 03 | **Rosé Gold** | Shimmer | `#c76f6a` | Rose-hip oil · Mineral mica |
| 04 | **Cherry Gloss** | Gloss | `#d4183d` | Cherry seed · Squalane |
| 05 | **Velvet Plum** | Velvet | `#5a1840` | Dark cacao · Shea butter |
| 06 | **Petal Nude** | Satin | `#b9726a` | Peach kernel · Pearl powder |
| 07 | **Garnet** | Cream | `#8d1028` | Pomegranate · Shea butter |
| 08 | **Blush Silk** | Sheer | `#d98a8f` | Violet leaf · Silk powder |

---

## Project Structure

```text
lipstick/
├── index.html              # Semantic page layout & section markup
├── package.json            # Dependencies (three, gsap, lenis, vite)
├── CREDITS.txt             # Media & asset attributions
├── public/
│   ├── muses/              # Editorial portrait images (muse-01.jpg – muse-10.jpg)
│   └── reels/              # 9 vertical lip reel videos (reel-01.mp4 – reel-09.mp4)
└── src/
    ├── main.js             # Entry point: Lenis + GSAP ScrollTrigger + scene init
    ├── audio/ambient.js    # Soft Web Audio felt-piano & pad ambient player
    ├── data/catalog.js     # Shades, chapters, hotspots, muses, reels, skin tones
    ├── styles/main.css     # Responsive styles, design tokens & animations
    ├── three/
    │   ├── lipstick.js     # Procedural lathed 3D lipstick, ribbon & petal geometries
    │   └── scene.js        # Fixed WebGL stage, scroll choreography & 3D->2D projection
    └── ui/
        ├── artwork.js      # Preloader/film canvas renderers & SVG fallbacks
        └── sections.js     # Carousels, reel viewer, shade finder, edit & bag drawer
```

---

## Getting Started

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Preview production bundle
npm run preview
```

---

## Credits

See [CREDITS.txt](./CREDITS.txt) for portrait attributions. Concept storefront built for demonstration purposes (no real orders or payments are processed).
