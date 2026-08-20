# Essentialist Design OS Platform — Spec

> **Status:** Implementation Complete — Connectivity Layer Shipped  
> **Author:** Essentialist Team  
> **Version:** 1.1.0  
> **Date:** 2026-01-18

---

## 1. Executive Summary

Essentialist is a design system and visual development platform built on a single founding principle: **remove everything that isn't essential**. The platform provides a complete toolkit for teams to build, document, deploy, and manage interface systems — all within a warm, paper-like environment that reduces cognitive load and puts the focus on the work.

The "no blue, no red, no purple" color law isn't a limitation. It's a creative constraint that produces calmer, more focused work environments. Every decision flows from this foundation.

---

## 2. Design Principles

### 2.1 The Color Law

**Rule:** No blue, red, or purple in the platform chrome. Period.

**Rationale:**
- Most design tools use blue as their primary accent (Figma, Sketch, Adobe, etc.)
- Blue-heavy interfaces create visual fatigue over long sessions
- Green on warm paper creates a unique, ownable identity
- The constraint forces creative problem-solving

**Allowed Colors:**
| Token | Light | Dark | Usage |
|-------|-------|------|-------|
| Paper | `#F7F3EC` | — | Ground |
| Ink | `#16130F` | — | Text |
| Green | `#00A95C` | `#00C96A` | Accent, actions |
| Yellow | `#FFE800` | `#FFE800` | Selection highlight |

**Enforcement:** The `color-law-test.js` script scans all CSS/JS for forbidden hues and fails CI if violations are detected.

### 2.2 Warm Paper Ground

The background isn't white (#FFFFFF) — it's warm paper (#F7F3EC). This:
- Reduces eye strain vs pure white
- Creates a physical, tactile feeling
- Differentiates from every other tool in the space
- Works beautifully in both light and dark modes

### 2.3 One Chromatic Spot

Green is the ONLY chromatic color in the system. Every interactive element, status indicator, and action uses green. This creates:
- Clear visual hierarchy (green = actionable)
- Reduced decision fatigue
- Strong brand recognition

### 2.4 Typographic Restraint

- **Sans:** Inter (body, UI) — clean, modern, readable at all sizes
- **Mono:** JetBrains Mono (inputs, code, metadata) — distinguishes system values from content
- **Scale:** 11px to 36px, tight line heights for dense interfaces

---

## 3. Architecture

### 3.1 File Structure

```
essentialist/
├── index.html              # Store / landing page
├── studio.html             # Visual builder
├── pipeline.html           # Deployment pipeline
├── components.html         # Component library
├── templates.html          # Template gallery
├── tokens.html             # Design token viewer
├── handoff.html            # Dev handoff
├── inspector.html          # Element inspector
├── css/
│   ├── tokens.css          # Design tokens (colors, spacing, etc.)
│   └── essentialist.css    # Component styles
├── src/
│   ├── icons.js            # 40+ SVG icon system
│   ├── theme.js            # Theme toggle + persistence
│   └── navigation.js       # View transitions + routing
└── openspec/
    └── changes/
        └── build-design-os-platform/
            └── spec.md     # This document
```

### 3.2 Tech Stack

- **Pure HTML/CSS/JS** — No frameworks, no build step
- **CSS Custom Properties** — All tokens in `:root`
- **SVG Icons** — Stroke-based, no fonts, no emoji
- **View Transitions API** — Native page transitions
- **CSS Scroll-Driven Animations** — Zero JS scroll effects
- **localStorage** — Theme persistence

---

## 4. UI/UX Specifications

### 4.1 Chrome

#### Topbar (48px fixed)
- Height: 48px exactly
- Background: transparent (inherits ground)
- Border: 1px hairline bottom
- Contains: Brand, nav items, actions

#### Sidebar (220px)
- Width: 220px
- Border: 1px hairline right
- Sections with mono labels (11px, uppercase, tracked)
- Active state: surface background + 600 weight

#### Properties Panel (280px)
- Width: 280px
- Border: 1px hairline left
- Form inputs in mono font
- Accent focus rings

### 4.2 Canvas

- Dot-grid background (radial-gradient, 20px spacing)
- Device switcher with SVG icons
- Breadcrumb trail showing element hierarchy
- Element selection with kind labels (mono, uppercase)
- Construction grid overlay (optional)

### 4.3 Scroll-Driven Reveals

```css
.reveal {
  animation: reveal var(--duration-slow) var(--ease-out) both;
  animation-timeline: view();
  animation-range: entry 0% entry 100%;
}
```

Zero JavaScript. Pure CSS via `animation-timeline: view()`.

### 4.4 View Transitions

```css
@view-transition {
  navigation: auto;
}
```

Native MPA page transitions. Falls back gracefully.

### 4.5 Selection Highlight

- Yellow `#FFE800` — same in both themes
- Applied to text selection and canvas element selection
- Creates consistent "highlighter" metaphor

---

## 5. Icon System

### 5.1 Specifications

- **Format:** Inline SVG, stroke-based
- **Stroke Width:** 1.5px
- **Caps:** Round
- **Fill:** None
- **Color:** Inherits `currentColor`
- **ViewBox:** 24×24
- **Count:** 40+ icons

### 5.2 Categories

| Category | Count | Icons |
|----------|-------|-------|
| Brand | 2 | logo, mark |
| Navigation | 7 | studio, pipeline, components, templates, tokens, handoff, inspector |
| Block Primitives | 11 | section, text, button, image, grid, list, form, card, hero, nav, footer |
| Actions | 14 | undo, redo, reset, theme, deploy, download, copy, delete, clone, save, edit, add, remove, lock, unlock |
| Device Previews | 4 | desktop, laptop, tablet, mobile |
| Status Indicators | 20+ | dot, play, pause, search, settings, check, close, info, warning, error, success, menu, filter, chevron, arrow, upload, code, eye, eyeoff, share, refresh, layers, database, calendar, clock, book, question, external |

### 5.3 Rendering

Icons render via `data-svg="name"` attributes:

```html
<span data-svg="studio"></span>
```

The icon system scans the DOM on load and injects SVG content. No build step required.

---

## 6. Theme System

### 6.1 Light Theme

```css
:root {
  --ground: #F7F3EC;    /* Warm paper */
  --text: #16130F;      /* Ink */
  --accent: #00A95C;    /* Riso green */
}
```

### 6.2 Dark Theme

```css
[data-theme="dark"] {
  --ground: #16130F;    /* Obsidian */
  --text: #F7F3EC;      /* Paper becomes ink */
  --accent: #00C96A;    /* Brighter green */
}
```

### 6.3 Persistence

1. Check `localStorage.getItem('essentialist-theme')`
2. If not set, check `prefers-color-scheme`
3. Default to light
4. On toggle: flip and persist
5. Listen for system changes (only override if no stored preference)

---

## 7. Shipping Pyramid

The platform ships in waves, each adding a complete layer:

### W0 — Foundation ✓
- [x] Color tokens
- [x] Typography system
- [x] Light/dark themes
- [x] Icon system (40+)
- [x] Component CSS
- [x] Theme persistence

### W0.5 — Connectivity ✓
- [x] All JS modules loaded in correct order
- [x] Global `svg()` function defined
- [x] `navigateTo()` implements real navigation
- [x] View containers (studio, project, templates, components, tokens, pipeline)
- [x] Canvas + palette + layer tree + properties containers
- [x] Toast container for app feedback
- [x] Graceful degradation (all init checks for element existence)
- [x] Event delegation for dynamic elements
- [x] CSS variable bridge (fold.js ↔ tokens.css)
- [x] Device switcher wired
- [x] Sidebar click handlers
- [x] Project card click handlers
- [x] Keyboard shortcuts functional

### W1 — Store
- [ ] Project grid with stagger animations
- [ ] Card components with preview
- [ ] Construction grid background
- [ ] Section labels
- [ ] Empty states

### W2 — Studio
- [ ] Visual canvas with dot grid
- [ ] Device switcher
- [ ] Breadcrumb trail
- [ ] Element selection
- [ ] Properties panel
- [ ] Block library

### W3 — Pipeline
- [ ] Build status
- [ ] Deployment history
- [ ] Preview URLs
- [ ] Rollback actions
- [ ] Webhook config

### W4 — Full Platform
- [ ] Component documentation
- [ ] Token viewer
- [ ] Dev handoff
- [ ] Team collaboration
- [ ] API endpoints

---

## 8. B2B Offering

### 8.1 Tier Structure

| | Starter | Team | Enterprise |
|---|---------|------|------------|
| **Price** | $0 | $29/mo | Custom |
| **Projects** | 3 | Unlimited | Unlimited |
| **Team Members** | 1 | 10 | Unlimited |
| **Components** | 50 | 500 | Unlimited |
| **Templates** | 10 | 100 | Unlimited |
| **Deployments** | 10/mo | 100/mo | Unlimited |
| **Support** | Community | Email | Dedicated |
| **SSO** | — | — | ✓ |
| **Audit Log** | — | — | ✓ |
| **SLA** | — | — | 99.9% |

### 8.2 Positioning

- **vs Figma:** Essentialist is opinionated. Figma is a blank canvas. Essentialist is a warm room with good tools already laid out.
- **vs Webflow:** Essentialist is for design systems, not marketing sites. It's for teams building products.
- **vs Storybook:** Essentialist includes the visual builder. Storybook is documentation-only.

---

## 9. Performance Budgets

| Metric | Target | Maximum |
|--------|--------|---------|
| First Contentful Paint | < 1.0s | 1.5s |
| Largest Contentful Paint | < 1.5s | 2.5s |
| Time to Interactive | < 2.0s | 3.0s |
| Cumulative Layout Shift | < 0.05 | 0.1 |
| Total Bundle Size | < 50KB | 100KB |
| CSS Size | < 30KB | 50KB |
| JS Size | < 20KB | 40KB |
| Icon System | < 15KB | 25KB |

---

## 10. Color Law Test

### 10.1 Forbidden Hues

The following hue ranges are forbidden in chrome:

- **Blue:** 200°–260°
- **Red:** 0°–20° and 340°–360°
- **Purple:** 260°–320°

### 10.2 Test Implementation

```javascript
// color-law-test.js
const FORBIDDEN_RANGES = [
  { min: 200, max: 260, name: 'blue' },
  { min: 0, max: 20, name: 'red' },
  { min: 340, max: 360, name: 'red' },
  { min: 260, max: 320, name: 'purple' }
];

function hslToHue(hsl) {
  // Parse HSL and return hue value
  const match = hsl.match(/hsl\((\d+)/);
  return match ? parseInt(match[1]) : null;
}

function isForbidden(hue) {
  return FORBIDDEN_RANGES.some(range => hue >= range.min && hue <= range.max);
}

// Scan all CSS files
// Fail build if violations found
```

### 10.3 Exceptions

- User-generated content (images, custom CSS)
- Third-party embeds
- Brand assets (logos may contain any color)

---

## 11. Implementation Order

1. **Tokens** → Colors, spacing, typography, radii
2. **Icons** → SVG system with data-svg rendering
3. **Theme** → Light/dark with localStorage persistence
4. **Components** → Buttons, inputs, cards, panels
5. **Layout** → Shell, topbar, sidebar, main
6. **Store** → Project grid, stagger animations
7. **Studio** → Canvas, device switcher, properties
8. **Pipeline** → Deploy status, history
9. **Docs** → Token viewer, component docs
10. **Handoff** → Dev specs, export

---

## 12. Open Questions

1. Should we support custom accent colors for enterprise customers?
2. Do we need a plugin system for third-party blocks?
3. Should the icon system support custom icon uploads?
4. How do we handle offline mode?
5. What's the migration path from Figma/Sketch?

---

## 13. Success Metrics

- **Adoption:** 100 teams in first 6 months
- **Retention:** 80% monthly active after 3 months
- **Performance:** All budgets met on 95th percentile
- **Satisfaction:** NPS > 50
- **Color Law:** Zero violations in production

---

*End of spec.*
