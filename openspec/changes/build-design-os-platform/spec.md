# SPEC — blueredandpurple.world: Kernel Superset & B2B Design OS

> **Owner:** senik · **Status:** approved-for-implementation · **Wave:** W0→W4 pyramid launch
> 
> This spec supersedes all previous blueredandpurple.world direction. It consolidates the mode-wheel design system (from `blue-red-and-purple-website`), the Document IR kernel (from this repo), and a levelsio-style B2B product offering into one shipping roadmap.

---

## 1. The Founding Idea

> **One kernel. N design systems. B2B frontend delivery at machine speed.**

blueredandpurple.world is a **frontend JIT agency OS**. The pitch:

> *"Describe what you need. Get production-grade frontend in hours, not weeks."*

We offer B2B design & technical consultancy as a product. The agency has a name (blue red + purple), a design philosophy (the color law, essentialist restraint), and a shipping machine (the kernel). Everything — the public site, the generator, the templates, the client handoff — runs on one Document IR.

---

## 2. Design System Takeover — 1:1 from Astro Mode-Wheel

The current design style is **locked** to the `essential` mode from `blue-red-and-purple-website/src/styles/modes/essential.css`. That site's design truth is the spec. Here's the 1:1 translation to this repo's CSS custom properties:

### 2.1 Color Law (NON-NEGOTIABLE)

Chrome NEVER uses blue, red, or purple. This is the founding joke of the agency name.

| Forbidden hue band | Why |
|---|---|
| Red 345°–15° | The name says "red" — chrome can't use it |
| Blue/Cyan 180°–270° | The name says "blue" — chrome can't use it |
| Purple/Violet 270°–345° | The name says "purple" — chrome can't use it |

**Allowed chromatic territory:** Yellow→Orange→Green (15°–180°). Near-achromatic ink tints exempt.

| Token | Hex | Role |
|---|---|---|
| `--paper` / `--bg-canvas-doc` | `#F7F3EC` | Light mode ground |
| `--paper-1` | `#EFEAE0` | Light mode surface |
| `--ink` / `--fg` | `#16130F` | Light mode text |
| `--ink-1` | `#3D3A34` | Light mode secondary |
| `--ink-2` | `#6E6A61` | Light mode muted |
| `--ink-3` | `#A8A399` | Light mode faint |
| `--line` / `--border` | `#D7D0C4` | Light mode lines |
| `--riso-yellow` | `#FFE800` | Spot highlight |
| `--riso-orange` | `#FF6C2F` | Brutal mode spot |
| `--riso-green` | `#00A95C` | Clay mode spot + accent |

Dark mode flips paper↔ink: `--paper: #16130F`, `--ink: #F7F3EC`, `--line: #33302A`.

### 2.2 Typography (TWO families total)

| Family | Use | Source |
|---|---|---|
| **Archivo** variable (wght 100–900 + width axis) | Display + body | Self-hosted woff2 |
| **IBM Plex Mono** | Labels, meta, nav rail, code | Self-hosted woff2 |

Scale (Tachyons `f1–f7` + display):

| Token | Value | Use |
|---|---|---|
| `--type-label` | `0.82rem` | Eyebrows, indices, tags, keys, meta |
| `--type-meta` | `0.95rem` | Chrome nav, secondary text |
| `--type-body` | `1.2rem` | Body copy, descriptions |
| `--type-display` | `clamp(3rem, 8vw, 6.5rem)` | Hero/title per mode |
| `--wght-display` | `300` | Essential = thin display |
| `--wght-body` | `380` | Body weight |
| `--wght-label` | `450` | Label weight |

### 2.3 Spacing & Grid

| Token | Value | Use |
|---|---|---|
| `--edge` | `clamp(1.4rem, 6vw, 8rem)` | Page horizontal margin |
| `--chrome-inset` | `1.4rem` | Pinned chrome offset |
| `--space-1`–`--space-6` | `0.4rem`–`4rem` | Spacing scale |
| `--border-w` | `1px` | Essential = hairline |
| `--radius` | `0` | Essential = no radius |
| `--shadow` | `none` | Essential = no shadow |
| `--surface` | `transparent` | Essential = no surface bg |

### 2.4 Motion

| Token | Value |
|---|---|
| `--dur` | `0.5s` |
| `--ease` | `cubic-bezier(0.22, 1, 0.36, 1)` |

### 2.5 Construction Grid (pinned decor)

Three vertical lines at `--rig-v-1: var(--edge)`, `--rig-v-2: 20%`, `--rig-v-3: 30%`. Two horizontal at `--rig-h-1: 24%`, `--rig-h-2: 76%`. Hairline `var(--line)` at 0.6 opacity. Fixed position, pointer-events none.

### 2.6 Dot Language

Filled dot = active/hovered. Outline dot = idle. `width/height: 0.5rem`, `border: 1px solid currentColor`, `border-radius: 100%`.

### 2.7 Scroll-Driven Reveals (CSS-only)

```css
@media (prefers-reduced-motion: no-preference) {
  @supports (animation-timeline: view()) {
    .band {
      animation: band-rise both;
      animation-timeline: view();
      animation-range: entry 0% entry 55%;
    }
  }
}
```

Every `.band` rises + fades as it enters the viewport. Zero JS. Firefox/reduced-motion renders fully visible.

### 2.8 View Transitions (MPA)

```css
@view-transition { navigation: auto; }
```

Full-screen animation between pages. Browsers without support navigate normally.

### 2.9 Enforced by Test

A vitest unit test iterates every color token in `css/tokens.css` and fails if any hue falls in a forbidden band. The color law cannot regress silently.

---

## 3. The Kernel Superset — Document IR Architecture

This is the "fantasy VM" for websites. Every page, section, block, and token is a plain JSON shape. One `fold()` function renders any document. This kernel powers EVERYTHING: the public site, the generator output, the templates, the client previews.

### 3.1 Node Kinds (7 atomic types)

| Kind | Purpose | Editable Props |
|---|---|---|
| `page` | Root container | `title`, `theme` |
| `section` | Layout container | `pad`, `align`, `gap`, `direction` |
| `text` | Heading/paragraph/label | `size`, `weight`, `color`, `align` |
| `image` | Visual asset | `src`, `fit`, `radius` |
| `button` | Call-to-action | `variant`, `size` |
| `list` | Repeating items | `direction`, `gap` |
| `grid` | Column layout | `cols`, `gap` |
| `form` | Input collection | `action`, `method` |

### 3.2 The Fold Function

```js
function fold(node) {
  const el = document.createElement(node.kind === 'page' ? 'div' : node.kind === 'text' ? 'p' : 'div');
  el.dataset.id = node.id;
  el.dataset.kind = node.kind;
  applyTokens(el, node.props); // props → CSS custom properties
  if (node.text) el.textContent = node.text;
  if (node.children) node.children.forEach(c => el.appendChild(fold(c)));
  return el;
}
```

One function. Deterministic. Every document renders identically every time. `<16ms` for documents under 500 nodes.

### 3.3 State Model

```js
const Doc = {
  current: null,    // the document IR
  log: [],          // append-only event log
  pointer: -1,      // for undo/redo
  
  apply(event) {
    this.log = this.log.slice(0, this.pointer + 1);
    this.log.push(event);
    this.pointer++;
    this.current = foldEvent(this.current, event);
    render();
  }
};
```

Event types: `set`, `add`, `remove`, `move`, `text`.

### 3.4 Token Application

`applyTokens(el, props)` maps every prop to a CSS custom property from the closed scale:

| Prop | CSS Var | Scale |
|---|---|---|
| `pad` | `--pad` | `--s1`–`s6` (8px grid) |
| `size` | `--size` | `--t1`–`--t7` |
| `weight` | `--weight` | `--w1`–`--w3` |
| `color` | `--color` | `--ink`, `--ink-1`, `--ink-2`, `--ink-3`, `--spot` |
| `gap` | `--gap` | `--s1`–`s6` |
| `cols` | `--cols` | `1`–`6` |

No literals at render site. Everything is from the closed scale.

---

## 4. The Shipping Pyramid (levelsio method)

Each wave is shippable. W0 proves the architecture. W4 proves the product vision.

```
          /\        ← W4: Full B2B Service OS (all phases wired, client portal)
         /  \
        /    \      ← W3: Agentic phases (Discover→Design→Build→Ship factory)
       /      \
      /        \    ← W2: Visual-first editing (inline canvas, drag/dock)
     /          \
    /            \  ← W1: Static landing (store.html, brand, offer)
   /______________\
  /                \
 /                  \ ← W0: Kernel (IR + fold + render, no UI)
/____________________\
```

### W0 — Kernel (THIS REPO, NOW)
- Document IR + fold() + render ✅ (done)
- Token scale ✅ (done, needs color-law enforcement)
- Command registry ✅ (done)
- JSON inspector (back door) ✅ (done)

### W1 — Static Landing (store.html, needs redesign)
- Match essential mode 1:1
- Hero with gradient-text headline
- Capabilities grid
- Template catalog (8 templates)
- AI generator with style selector
- Pricing (Single $1,500 / Retainer $5,000 / Enterprise)
- Process timeline
- Footer with contact

### W2 — Visual-First Canvas (index.html, needs redesign)
- Match essential mode 1:1 (hairlines, no radius, no shadows)
- Block palette (7 primitives)
- Click-to-edit text
- Drag-to-reorder sections
- Device preview (desktop/laptop/tablet/mobile)
- Inspector panel (props)
- Layer navigator

### W3 — Agentic Factory (partially built)
- Phase 1: Discover (brief → spec) ✅
- Phase 2: Design (spec → IR) ✅
- Phase 3: Build (IR → HTML) ✅
- Phase 4: Ship (deploy + handoff) ✅
- Redesign to match essential mode

### W4 — B2B Service OS (the product)
- Client portal (auth, project history)
- Template marketplace (buy/sell)
- White-label handoff
- Retainer dashboard
- Stripe billing integration
- Team collaboration

---

## 5. B2B Product Offering

### 5.1 The Pitch

> **"We build your frontend on demand."**

AI-powered design iterations. Production-grade code. Deployed to edge in hours, not weeks.

### 5.2 Three Tiers

| Tier | Price | What's Included |
|---|---|---|
| **Single Project** | `$1,500/project` | 4 visual iterations, unlimited refinement, production HTML/CSS/JS, Vercel deployment, 24h delivery |
| **Monthly Retainer** | `$5,000/month` | 8 projects/month, priority queue, custom template training, dedicated pipeline, white-label |
| **Enterprise** | Custom | Unlimited projects, custom design system training, NDA/SOW, Slack/Teams integration, dedicated lead |

### 5.3 The Generator (the "product" surface)

The generator is the self-serve entry point:
1. **Prompt** — Describe what you need in plain language
2. **Generate** — Get 2-6 complete visual iterations (Cerebras AI or client-side fallback)
3. **Choose** — Pick your favorite direction
4. **Refine** — Iterate until pixel-perfect
5. **Deploy** — One click to Vercel edge, or download HTML

Each iteration is a complete, responsive HTML document rendered through the kernel.

### 5.4 Template Library (the "product catalog")

8 production-ready templates, each a Document IR preset:
- SaaS Landing, Agency Portfolio, Dashboard UI, E-Commerce Storefront
- Product Launch, Documentation Site, FinTech Landing, Marketplace Platform

Each template is a `doc` object in `src/templates.js`. Clicking a template loads it into the canvas for visual editing, or generates AI variations from it.

---

## 6. levelsio Parallels

What levelsio does that we mirror:

| levelsio pattern | blueredandpurple equivalent |
|---|---|
| Ship fast, iterate in public | W0→W4 pyramid, ship every wave |
| "Just build it" mentality | No-build-step, vanilla PHP/jQuery |
| Simple products, clear offers | 3-tier pricing, one generator |
| Builds in public (Twitter/X) | Open spec-driven development |
| Low-tech stack | PHP + jQuery, no framework tax |
| Solo founder, high leverage | AI-powered generation (Cerebras) |
| Product = the offering | The generator IS the product |
| Templates as IP | Template library as trained AI data |

The key insight: **levelsio ships products. blueredandpurple ships frontend.** The generator is the product. The templates are the IP. The kernel is the moat.

---

## 7. File Architecture

```
blueredandpurple-vanilla-php-jquery/
├── index.php              # Router + entry point
├── index.html             # Design OS (canvas + factory)
├── store.html             # B2B landing + generator
├── api/
│   └── generate.php       # Cerebras proxy (POST → Llama 3.1 70B)
├── src/
│   ├── store.js           # Store app (generator, templates, deploy)
│   ├── app.js             # Core bootstrap
│   ├── canvas.js          # Visual canvas rendering
│   ├── controls.js        # Props panel + palette
│   ├── doc.js             # Document state + event log
│   ├── templates.js       # Template & component presets
│   ├── commands.js        # Command registry
│   ├── fold.js            # fold(doc) → DOM
│   ├── inspector.js       # JSON inspector (back door)
│   └── phases/
│       ├── discover.js    # Phase 1: brief → spec
│       ├── design.js      # Phase 2: spec → IR
│       ├── build.js       # Phase 3: IR → HTML
│       └── ship.js        # Phase 4: deploy + handoff
├── css/
│   ├── tokens.css         # Design tokens (color law enforced)
│   ├── blocks.css         # Block render styles
│   ├── chrome.css         # App chrome (topbar, sidebars, status)
│   └── store.css          # Store/landing styles
├── data/
│   └── pages/             # Saved documents (.json)
├── templates/             # Server-side templates
├── openspec/              # Spec-driven development
│   └── changes/
│       └── build-design-os-platform/
│           ├── spec.md    # This file
│           ├── design.md  # Architecture design
│           ├── proposal.md
│           └── tasks.md
└── vercel.json            # Deployment config
```

---

## 8. Performance Budgets

| Metric | Budget |
|---|---|
| First paint | `< 1s` (critical CSS inline, rest async) |
| fold() render | `< 16ms` for <500 nodes |
| Command dispatch | `< 50ms` |
| Total CSS | `< 8KB` (achromatic, token-based) |
| Total JS | `< 12KB` (jQuery + app modules) |
| AI generation | `< 30s` per iteration (Cerebras) |

---

## 9. Color Law Test (Enforcement)

```ts
// test/color-law.test.ts
import { tokens } from '../css/tokens.css';

const FORBIDDEN_RANGES = [
  { min: 345, max: 15 },   // red
  { min: 180, max: 270 },  // blue/cyan
  { min: 270, max: 345 },  // purple/violet
];

test('no chrome token uses forbidden hues', () => {
  for (const [name, hex] of Object.entries(tokens)) {
    const hsl = hexToHsl(hex);
    if (hsl.s < 5) continue; // achromatic exempt
    for (const range of FORBIDDEN_RANGES) {
      expect(
        hsl.h >= range.min && hsl.h <= range.max,
        `${name} (${hex}) hue ${hsl.h}° is in forbidden range`
      ).toBe(false);
    }
  }
});
```

---

## 10. Implementation Order

### Phase A: Design System Takeover (W1)
1. Replace `css/tokens.css` with essential-mode tokens (color law, Archivo + IBM Plex Mono, spacing)
2. Redesign `store.html` to match essential mode 1:1 (hairlines, no radius, no shadows, construction grid)
3. Add scroll-driven reveals + view transitions
4. Add color-law test

### Phase B: Kernel Hardening (W0→W2)
5. Enforce token scale in `fold()` (no literals)
6. Redesign `index.html` canvas to match essential mode
7. Wire template loading into canvas (click template → load IR → render)
8. Inline text editing on canvas

### Phase C: Generator + B2B (W2→W3)
9. Polish AI generator (Cerebras + fallback)
10. Template catalog with "use as starting point"
11. Deploy flow (Vercel API integration)
12. Client handoff mode (read-only preview link)

### Phase D: Product Launch (W4)
13. Stripe billing (Single/Retainer)
14. Client portal (auth, project history)
15. Template marketplace
16. White-label handoff

---

## 11. Non-Goals

- No canvas renderer (SVG/WebGL). HTML/CSS is the scene graph.
- No real-time collaboration (single-user, local-first).
- No AI code generation in the kernel (agentic phases are deterministic; AI is only in the generator).
- No mobile app (responsive web only).
- No CMS for end-users (this is the design team's tool).
- No blue, red, or purple in chrome. Ever. The color law is forever.

---

## 12. Decision Log

| ID | Decision | Rationale |
|---|---|---|
| D001 | Essential mode as default | Restraint greets first; the wheel proves range |
| D002 | Color law enforced by test | Cannot regress silently |
| D003 | Archivo + IBM Plex Mono only | Two families total, self-hosted |
| D004 | Document IR as universal kernel | One fold() powers everything |
| D005 | PHP + jQuery, no framework | Boring stack, maximum shipping speed |
| D006 | Cerebras + client-side fallback | Always works, even offline |
| D007 | 8px grid, closed token scale | No literals at render site |
| D008 | Shipping pyramid W0→W4 | Every wave is a complete product |
| D009 | 3-tier B2B pricing | Simple, transparent, levelsio-style |
| D010 | Spec-driven development | openspec/changes/ for every feature |
