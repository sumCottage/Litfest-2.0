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

**Elysium** opens with a golden pattern and a spell written in light. The camera moves through the central **O** of *Alohomora* as the Literary Club credit appears and the paper castle unfolds. Scrolling back stops at Elysium. Choose Replay to watch the opening again.

### The Seven Chapters

| Chapter | Realm | What Unfolds |
| :---: | :--- | :--- |
| **I** | **Alohomora** | Gold tracery, live Harry P lettering and a GSAP reveal |
| **II** | **The Passage** | Zoom through the central O, followed by a particle trail and the Literary Club credit |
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
| **01** | **Kabhi Quiz Kabhi Fun** | Team up to answer questions on literature and pop culture, solve riddles and spot the wordplay. |
| **02** | **Oye Hoye Kya Scene Hai** | Share a story, perform a poem, sing a song or recite a few lines of shayari on stage. |
| **03** | **Sansani** | Follow the clues and use your imagination to tell a suspenseful story. What twist will change how the clues fit together? |
| **04** | **Tales in Texture** | Use words and art to tell a story. Explore how different textures can bring a memory or an emotion to life. |
| **05** | **Sansad Unplugged** | Debate current affairs and social issues. Defend your position and respond to arguments from the other side. |
| **06** | **Kahani Shabd Shabd Ki** | Start with a single line and turn a surprise prompt into a story before time runs out. Experiment with genre and point of view. |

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
│   ├── FallenLetter.tsx            # About letter
│   ├── AlohomoraTitle.tsx          # GSAP lettering and portal zoom
│   ├── ElysiumTitle.tsx            # Elysium crest & animated title
│   ├── Footer.tsx                  # Drifting mist footer & chapter jump links
│   ├── GlimmerLoader.tsx           # Gold & emerald loading shimmer
│   ├── Preloader.tsx               # Initial page preloader
│   ├── ScrollExperience.tsx        # Master scroll runway, GSAP/Lenis & WebGL stage
│   ├── SnitchCursor.tsx            # Animated Golden Snitch cursor
│   ├── TopNavBar.tsx               # Top bar with chapter nav & intro replay
│   ├── WebGLAtmosphere.tsx         # Three.js volumetric fog, lightning & ash
│   └── ParchmentMap.tsx            # "Who Are We?" map
├── data/
│   ├── eventsData.ts               # All 6 event scrolls
│   └── membersData.ts              # Core Council + all Guild members
├── hooks/use-mobile.ts             # Mobile viewport detection
├── lib/
│   ├── scrollChoreography.ts       # Scroll timeline & portal math
│   ├── scrollChoreography.test.ts  # Choreography unit tests
│   └── laneRenderer.ts             # Hall renderer
└── public/assets/                  # Scroll textures, stadium & castle art, member cards
```

---

## ✍️ Customizing for Future Editions

- **Update Events, Venues & Registration Links** → `ELYSIUM_EVENTS` in `data/eventsData.ts`
- **Add / Update Members & Designations** → `CORE_MEMBERS` & `ELYSIUM_MEMBERS` in `data/membersData.ts` *(designations auto-display for Office Bearers and domain Leads/Co-Leads)*
- **Edit About Copy** → `lines` in `components/FallenLetter.tsx`
- **Edit Club Intro Copy** → `components/ParchmentMap.tsx`

---

<div align="center">

*Forged with ink, stormlight, and late-night code by the Literary Club.*

</div>
