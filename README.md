<div align="center">

# ✨ ELYSIUM — Literary Club ✨

> *"Where ancient ink awakens in the storm, and every chapter unlocks a hidden realm."*

**The official interactive web experience for the Literary Club's annual festival.**  
Built with **Next.js 15**, **React 19**, **Three.js**, **GSAP**, **Lenis**, and **Tailwind CSS v4**.

![Next.js](https://img.shields.io/badge/Next.js-15-040d0e?style=for-the-badge&logo=next.js&logoColor=e2eceb)
![React](https://img.shields.io/badge/React-19-040d0e?style=for-the-badge&logo=react&logoColor=9cd1cd)
![Three.js](https://img.shields.io/badge/Three.js-WebGL-040d0e?style=for-the-badge&logo=three.js&logoColor=d8b878)
![GSAP](https://img.shields.io/badge/GSAP-ScrollTrigger-040d0e?style=for-the-badge&logo=greensock&logoColor=9cd1cd)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-040d0e?style=for-the-badge&logo=tailwindcss&logoColor=a7c8c6)

</div>

---

## 🪄 Step Through the Keyhole

Forget static fest landing pages. **Elysium** opens inside a raging storm — complete with forked lightning, a fluttering **Golden Snitch** cursor, and optional procedural wind & thunder ambience — before pulling you straight through the **"O"** of *Alohomora* into the castle grounds.

### The Seven Chapters

| Chapter | Realm | What Unfolds |
| :---: | :--- | :--- |
| **I** | **Alohomora** | Storm-veiled blueprint portal, lightning flashes & Web Audio ambience (`GothicAmbienceEngine`) |
| **II** | **The Passage** | GPU canvas zoom diving straight through the keyhole into the brooding gothic castle |
| **III** | **Elysium** | Crest & letter-by-letter emergence of the *Elysium* wordmark in volumetric WebGL mist |
| **IV** | **About** | Nocturnal emerald sanctuary plaque with scroll-scrubbed ink & a live fest countdown timer |
| **V** | **Who Are We?** | Ornate emerald frame showcase introducing the Literary Club |
| **VI** | **Events & Enchantments** | Blood-moon stadium backdrop with **six interactive parchment scrolls** that unroll on tap |
| **VII** | **Meet Our Members** | **Core Council** cards + expandable **7 Guild Domains**, closed out by a drifting mist footer |

---

## 📜 The Six Scrolls (Events Lineup)

Tap any scroll in the archive (`data/eventsData.ts`) and watch its carved rollers rotate open:

| Scroll | Event | Vibe |
| :---: | :--- | :--- |
| **01** | **Kabhi Quiz Kabhi Fun** | Fast, chaotic teams quiz blending literature, pop culture & trick questions |
| **02** | **Unfiltered — Open Mic** | Poetry, shayari, singing & unscripted storytelling with live dares |
| **03** | **Sansad Unplugged — Open Debate** | Surprise motion, two fiery camps, rapid crossfire |
| **04** | **Plot Twist — Story Writing** | Everyone starts with the same opening line — then the genre flips mid-way |
| **05** | **Murder Mystery** | Live whodunit packed with suspects, clues & interrogations |
| **06** | **Literary Cosplay & Character Parade** | Books, mythology & graphic novels brought to the runway |

---

## 🛡️ The Guilds Behind the Magic

Under **Meet Our Members** (`data/membersData.ts`), the fest runs on the **Core Council** (*Office Bearers*) and seven specialized guilds:

- 🎨 **Design Guild** (`Design`)
- ✒️ **Chronicle Scribes** (`Content`)
- 📣 **Envoys & Heralds** (`PR`)
- ⚖️ **Order Stewards** (`Management`)
- ⚡ **Arcane Engineers** (`Technical`)
- 🎥 **Pensieve Lens** (`Media and Production`)
- 🦉 **Owl Post** (`Social Media`)

---

## ⚗️ Summon It Locally

Make sure **Node.js 20+** is installed, then cast the setup spells:

```bash
# 1. Install dependencies
npm install

# 2. (Optional) Copy env template if configuring AI Studio / Gemini keys
cp .env.example .env.local

# 3. Light up the dev server
npm run dev
```

Head to **[http://localhost:3000](http://localhost:3000)** and scroll to unlock the seal.

### Spellbook (Scripts)

| Command | What It Does |
| :--- | :--- |
| `npm run dev` | Starts Next.js dev server (`.next-dev/`) |
| `npm run build` | Compiles & prerenders the production bundle (`.next/`) |
| `npm run start` | Serves the production build |
| `npm run lint` | Runs ESLint across the codebase |
| `npm run clean` | Clears Next.js build output |

---

## 🗺️ Marauder's Map (Repo Layout)

```text
Litfest-2.0/
├── app/
│   ├── globals.css                 # Tailwind v4, Lenis & custom keyframes
│   ├── layout.tsx                  # MedievalSharp & Cormorant Garamond fonts + metadata
│   ├── not-found.tsx               # Custom 404 page
│   └── page.tsx                    # Preloader + ScrollExperience entry
├── components/
│   ├── events/                     # Interactive scroll archive & unrolling parchment modal
│   ├── members/                    # Core Council & Guild MemberCard showcase
│   ├── AboutPlaque.tsx             # Ink-seep About plaque & live countdown
│   ├── AlohomoraPortalCanvas.tsx   # Canvas portal zoom into the castle
│   ├── ElysiumTitle.tsx            # Elysium crest & animated title
│   ├── Footer.tsx                  # Drifting mist footer & chapter jump links
│   ├── GlimmerLoader.tsx           # Gold & emerald loading shimmer
│   ├── Preloader.tsx               # Initial page preloader
│   ├── ScrollExperience.tsx        # Master scroll runway, GSAP/Lenis & WebGL stage
│   ├── SnitchCursor.tsx            # Animated Golden Snitch cursor
│   ├── TopNavBar.tsx               # Top bar with chapter nav, sound toggle & replay
│   ├── WebGLAtmosphere.tsx         # Three.js volumetric fog, lightning & ash
│   └── WhoAreWeSection.tsx         # "Who Are We?" reel showcase
├── data/
│   ├── eventsData.ts               # All 6 event scrolls
│   └── membersData.ts              # Core Council + all Guild members
├── hooks/use-mobile.ts             # Mobile viewport detection
├── lib/
│   ├── ambientAudio.ts             # Zero-dependency Web Audio wind & thunder synth
│   ├── scrollChoreography.ts       # Scroll timeline & portal math
│   ├── scrollChoreography.test.ts  # Choreography unit tests
│   └── utils.ts                    # Utility helpers
└── public/assets/                  # Scroll textures, stadium & castle art, member cards
```

---

## ✍️ Customizing for Future Editions

- **Update Events, Venues & Registration Links** → `ELYSIUM_EVENTS` in `data/eventsData.ts`
- **Add / Update Members & Designations** → `CORE_MEMBERS` & `ELYSIUM_MEMBERS` in `data/membersData.ts` *(designations auto-display for Office Bearers and domain Leads/Co-Leads)*
- **Set Fest Countdown Target & About Copy** → `PROPHECY_TARGET_ISO` & `ABOUT_INK_LINES` in `components/AboutPlaque.tsx`
- **Edit Club Intro Copy** → `WHO_ARE_WE_LINES` in `components/WhoAreWeSection.tsx`

---

<div align="center">

*Forged with ink, stormlight, and late-night code by the Literary Club.*

</div>
