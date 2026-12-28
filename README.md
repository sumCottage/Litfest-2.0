<div align="center">

# ✨ ELYSIUM — Literary Club ✨

> *"Where ancient ink awakens in the storm, and every chapter unlocks a hidden realm."*

**The official website for Elysium, the Literary Club’s annual festival.**

![Next.js](https://img.shields.io/badge/Next.js-15-040d0e?style=for-the-badge&logo=next.js&logoColor=e2eceb)
![React](https://img.shields.io/badge/React-19-040d0e?style=for-the-badge&logo=react&logoColor=9cd1cd)
![Three.js](https://img.shields.io/badge/Three.js-WebGL-040d0e?style=for-the-badge&logo=three.js&logoColor=d8b878)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9-040d0e?style=for-the-badge&logo=typescript&logoColor=9cd1cd)
![GSAP](https://img.shields.io/badge/GSAP-3-040d0e?style=for-the-badge&logo=gsap&logoColor=9cd1cd)
![Anime.js](https://img.shields.io/badge/Anime.js-5-040d0e?style=for-the-badge&logoColor=d8b878)
![Lenis](https://img.shields.io/badge/Lenis-1-040d0e?style=for-the-badge)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-040d0e?style=for-the-badge&logo=tailwindcss&logoColor=a7c8c6)

</div>

---

## 🪄 Step Through the Keyhole

A spell appears in gold against a patterned background. The camera passes through the middle **O** in *Alohomora*, revealing the Literary Club credit as a paper castle unfolds. Once you reach **Elysium**, scrolling back takes you only as far as the title. Select Replay to watch the opening again.

### The Eight Chapters

| Chapter | Realm | What Unfolds |
| :---: | :--- | :--- |
| **I** | **Alohomora** | The letters of *Alohomora* appear against a pattern of gold tracery. |
| **II** | **The Passage** | The camera passes through the central O as a trail of particles reveals the Literary Club credit. |
| **III** | **Elysium** | The paper castle unfolds behind the festival title. Scroll through its gates to enter the great hall. |
| **IV** | **About** | Ink spreads across a letter introducing the festival. A hanging clock marks the opening date and time. |
| **V** | **Who Are We?** | A parchment map introduces the Literary Club and its work. |
| **VI** | **Events & Enchantments** | Open any of the six scrolls to see the event details and registration links for CGU students and visitors from other colleges. |
| **VII** | **Meet Our Members** | Meet the Core Council, then select one of seven guilds to browse its members. |
| **VIII** | **Write Upon the Diary** | Choose **Contact** in the menu to open the diary section and send a message to the Literary Club. |

---

## 📜 The Six Scrolls (Events Lineup)

Tap a scroll to see the carved rollers turn and reveal the event details. The event listings are in `data/eventsData.ts`.

| Scroll | Event | Vibe |
| :---: | :--- | :--- |
| **01** | **Kabhi Quiz Kabhi Fun** | Work with your team to solve riddles, spot wordplay and answer questions about literature and pop culture. |
| **02** | **Oye Hoye Kya Scene Hai** | Take the stage with a story, a poem, a song or a few lines of shayari. |
| **03** | **Sansani** | Build a suspense story around the clues. Give it a twist that changes how the audience understands them. |
| **04** | **Tales in Texture** | Combine words and art to tell a story. Use texture to capture a memory or a feeling. |
| **05** | **Sansad Unplugged** | Debate current affairs and social issues. Make your case and respond to the opposing team’s arguments. |
| **06** | **Kahani Shabd Shabd Ki** | You get an opening line, a surprise prompt and a time limit. Choose a genre and a point of view, then write your story. |

---

## 🛡️ The Guilds Behind the Magic

The **Core Council** (*Office Bearers*) and seven guilds organize the festival. You’ll find their profiles under **Meet Our Members** and the roster in `data/membersData.ts`.

- 🎨 **Design Guild** (`Design`)
- ✒️ **Chronicle Scribes** (`Content`)
- 📣 **Envoys & Heralds** (`PR`)
- ⚖️ **Order Stewards** (`Management`)
- ⚡ **Arcane Engineers** (`Technical`)
- 🎥 **Pensieve Lens** (`Media and Production`)
- 🦉 **Owl Post** (`Social Media`)

---
  
## ⚗️ Summon It Locally

With **Node.js 20+** installed, run these commands from the project root.

```bash
npm install
npm run dev
```

Open **[http://localhost:3000](http://localhost:3000)** and scroll to break the seal.

To send messages from the diary, set `NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY` in `.env.local` and restart the development server. You can explore the rest of the site without a key.

### Spellbook (Scripts)

| Command | What It Does |
| :--- | :--- |
| `npm run dev` | Starts the Next.js development server (`.next-dev/`) |
| `npm run build` | Builds the site for production (`.next/`) |
| `npm run start` | Serves the production build |
| `npm run lint` | Runs ESLint across the codebase |
| `npm run clean` | Clears Next.js build output |
| `npm run editor` | Starts the Anime.js editor save server alongside the development server |

### Exploring the Code with Graphify

Graphify is an optional CLI. If you use [uv](https://docs.astral.sh/uv/), install it with `uv tool install graphifyy`. From the project root, build the code graph and try a query.

```bash
graphify update .
graphify query "How does ScrollExperience connect to RiddleDiarySection?"
```

Open `graphify-out/graph.html` to explore the graph in a browser. Run `graphify update .` again after code changes. Git ignores the generated files.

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
│   ├── diary/                      # Contact diary and message form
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
- **Add / Update Members & Designations** → `CORE_MEMBERS` & `ELYSIUM_MEMBERS` in `data/membersData.ts` *(the site automatically shows titles for Office Bearers, Leads and Co-Leads)*
- **Edit About Copy** → `lines` in `components/FallenLetter.tsx`
- **Edit Club Intro Copy** → `components/ParchmentMap.tsx`

---

<div align="center">

*Forged with ink, stormlight, and late-night code by the Literary Club.*

</div>
