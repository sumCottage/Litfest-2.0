# Elysium — Literary Club (`Litfest-2.0`)

An atmospheric, scroll-choreographed web experience for **Elysium**, the Literary Club's festival showcase. Built with **Next.js 15**, **React 19**, **Three.js**, **GSAP**, **Lenis**, and **Tailwind CSS v4**, combining a WebGL storm canvas, procedural Web Audio thunder & wind ambience, interactive unrolling parchment event scrolls, and collectible-style member cards.

---

## Features & Experience Flow

1. **Alohomora Storm Intro & Portal**
   - Opening storm curtain with forked lightning, a custom **Golden Snitch** cursor (`SnitchCursor`), and optional Web Audio wind & thunder ambience (`GothicAmbienceEngine`, muted by default and toggled from the top bar).
   - Scroll-driven dive through the middle **"O"** of the *Alohomora* blueprint into a brooding gothic castle (`AlohomoraPortalCanvas` + `WebGLAtmosphere`).
2. **Elysium Title Reveal**
   - Letter-by-letter emergence of the *Elysium* wordmark crowned by the Literary Club crest.
3. **About (`Welcome to Elysium`)**
   - Nocturnal emerald sanctuary backdrop with a scroll-scrubbed ink-seep reveal and a live countdown timer (`AboutPlaque`).
4. **Who Are We?**
   - Ornate emerald frame showcase introducing the club (`WhoAreWeSection`).
5. **Events & Enchantments**
   - Six interactive parchment scrolls (`ELYSIUM_EVENTS`) presented in an auto-fitting zigzag mobile view (switching to a 2-column grid in short landscape viewports) and a scrollable desktop section.
   - Selecting any scroll unrolls the textured parchment with counter-rotating rollers (`EventsSection`, `UnrolledParchment`, `EventDetails`).
6. **Meet Our Members**
   - Showcases **Office Bearers** (`CORE_MEMBERS`) with an expandable **Guild Domains** selector (`Design`, `Content`, `PR`, `Management`, `Technical`, `Media and Production`, `Social Media`), displaying designations for Office Bearers and domain Leads/Co-Leads (`MeetOurMembersSection`, `MemberCard`).
7. **Atmospheric Footer**
   - Layered mist transition (`Footer`) with quick chapter navigation back through the experience.

---

## Tech Stack

- **Framework**: Next.js `15` (App Router), React `19`, TypeScript `5`
- **Styling & Typography**: Tailwind CSS `v4`, `MedievalSharp` & `Cormorant Garamond` via `next/font/google`
- **3D & Motion**: Three.js (`WebGLAtmosphere`), GSAP + ScrollTrigger, Lenis, Motion, Lucide React
- **Audio**: Zero-dependency Web Audio API synthesizer (`lib/ambientAudio.ts`)

---

## Getting Started

### Prerequisites

- **Node.js** `20+`
- **npm** (or **Bun**, as `bun.lock` is also present)

### Installation & Development

```bash
# Install dependencies
npm install

# Optional: copy environment template if using AI Studio / server-side Gemini keys
cp .env.example .env.local

# Start the development server (outputs dev cache to .next-dev/)
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Available Scripts

| Script | Command | Description |
| :--- | :--- | :--- |
| `npm run dev` | `next dev` | Runs the Next.js development server |
| `npm run build` | `next build` | Builds the production bundle (`.next/`) |
| `npm run start` | `next start` | Serves the production build |
| `npm run lint` | `eslint .` | Runs ESLint across the repository |
| `npm run clean` | `next clean` | Clears Next.js build artifacts |

---

## Project Structure

```text
Litfest-2.0/
├── app/
│   ├── globals.css                 # Tailwind v4 setup, Lenis styles, custom keyframes
│   ├── layout.tsx                  # Google Fonts (MedievalSharp, Cormorant Garamond) & metadata
│   ├── not-found.tsx               # Custom 404 page
│   └── page.tsx                    # Entry page wrapping Preloader & ScrollExperience
├── components/
│   ├── events/                     # EventsSection, ScrollCollection, EventScroll, ScrollRoller,
│   │                               # UnrolledParchment, EventDetails, ScrollCloseControl
│   ├── members/                    # MeetOurMembersSection, MemberCard
│   ├── AboutPlaque.tsx             # Sanctuary plaque, ink-seep lines & countdown timer
│   ├── AlohomoraPortalCanvas.tsx   # GPU canvas portal zoom
│   ├── ElysiumTitle.tsx            # Forged Elysium wordmark
│   ├── Footer.tsx                  # Mist footer & chapter jump links
│   ├── GlimmerLoader.tsx           # Gold/emerald loading shimmer placeholder
│   ├── Preloader.tsx               # Initial page preloader
│   ├── ScrollExperience.tsx        # Main scroll runway, GSAP/Lenis & WebGL orchestration
│   ├── SnitchCursor.tsx            # Animated Golden Snitch cursor
│   ├── TopNavBar.tsx               # Fixed header with chapter links, audio & replay controls
│   ├── WebGLAtmosphere.tsx         # Three.js storm fog, lightning & ash particles
│   └── WhoAreWeSection.tsx         # "Who Are We?" showcase section
├── data/
│   ├── eventsData.ts               # Event archive definitions (ELYSIUM_EVENTS)
│   └── membersData.ts              # Office Bearers (CORE_MEMBERS) & Guild members (ELYSIUM_MEMBERS)
├── hooks/
│   └── use-mobile.ts               # Mobile viewport helper hook
├── lib/
│   ├── ambientAudio.ts             # Procedural Web Audio wind & thunder engine
│   ├── scrollChoreography.ts       # Deterministic scroll stage & portal math
│   ├── scrollChoreography.test.ts  # Unit tests for scroll choreography math
│   └── utils.ts                    # Shared class/utility helpers
├── public/assets/                  # WebP artwork, member card portraits, and UI sprites
└── next.config.ts                  # Separate .next-dev / .next distDir & asset cache headers
```

---

## Updating Content

- **Events**: Edit `ELYSIUM_EVENTS` in `data/eventsData.ts` to update titles, descriptions, dates, venues, rules, or registration URLs.
- **Members & Office Bearers**: Edit `CORE_MEMBERS` and `ELYSIUM_MEMBERS` in `data/membersData.ts`. Designations are automatically displayed on cards for Office Bearers (`titleBadge: 'Core Council'`) and domain Leads/Co-Leads (`role` containing `Lead` or `Co-Lead`).
- **Countdown Target & About Copy**: Update `PROPHECY_TARGET_ISO` and `ABOUT_INK_LINES` in `components/AboutPlaque.tsx`.
- **Who Are We Copy**: Update `WHO_ARE_WE_LINES` in `components/WhoAreWeSection.tsx`.
