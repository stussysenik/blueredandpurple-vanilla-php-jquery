# Tasks: Essentialist Design OS Platform

## Status Key
- [x] Done
- [ ] Todo

---

## W0 — Foundation & Design System ✓

- [x] Create `css/tokens.css` — Full token scale (spacing, type, color, weight, radius)
- [x] Create `css/chrome.css` — UI chrome (topbar, sidebar, panels)
- [x] Create `css/essentialist.css` — Shared components (buttons, forms, cards)
- [x] Create `src/icons.js` — 40+ SVG icon system with `data-svg` rendering
- [x] Create `src/theme.js` — Theme toggle + localStorage persistence
- [x] Create `src/navigation.js` — View routing + smooth scroll navigation
- [x] Create `css/store.css` — Landing page styles

## W1 — Store / Landing Page ✓

- [x] Create `store.html` — Full marketing landing page with generator
- [x] Create `src/store.js` — StoreApp with template catalog + AI generation
- [x] Create `api/generate.php` — Cerebras API proxy (POST → Llama 3.1 70B)
- [x] Client-side generation fallback (always works offline)

## W2 — Core Architecture (Kernel) ✓

- [x] Create `src/doc.js` — Document IR + undo/redo log + event system
- [x] Create `src/fold.js` — `fold(node)` function: IR → DOM compiler
- [x] Create `src/commands.js` — Command registry with `run()` dispatcher
- [x] Create `src/templates.js` — Seed projects + component library
- [x] Create `src/canvas.js` — Canvas rendering + selection + device switcher
- [x] Create `src/controls.js` — Palette + layer tree + property inspector
- [x] Create `src/inspector.js` — JSON/HTML code export (back door)
- [x] Create `src/app.js` — Master coordinator + view router
- [x] Create `src/phases/` — Phase modules (discover, design, build, ship)

## W3 — Connectivity Fix (Current) — IN PROGRESS

### Problem Statement
The frontend existed as isolated modules with no wiring:
1. `index.html` loaded only 3 of 11 JS files — the app core was missing
2. `svg()` function was called everywhere but never defined as a global
3. `navigateTo()` logged to console but didn't navigate
4. All interactive elements (sidebar, cards, nav) had no working click handlers
5. App expected DOM containers that didn't exist in the HTML

### Fixes Applied

- [x] **Fix svg() global function** — Added `function svg(name)` to `icons.js` that returns SVG markup from the `ICONS` registry
- [x] **Fix renderIcons() in app.js** — Updated to use null-safe `svg()` call
- [x] **Fix renderPalette() in controls.js** — Updated icon rendering to use null-safe `svg()` call
- [x] **Fix _getIconForKind() in controls.js** — Updated to use null-safe `svg()` call  
- [x] **Fix store.html icon rendering** — Updated inline script to use null-safe `svg()` call
- [x] **Load all JS modules in index.html** — Added `<script>` tags for doc.js, fold.js, templates.js, commands.js, canvas.js, controls.js, inspector.js, app.js
- [x] **Fix navigateTo() in navigation.js** — Implemented real navigation: section scroll, view switching, external page routing
- [x] **Add sidebar click handlers** — `.sidebar-item` elements now toggle active state
- [x] **Add project card click handlers** — Cards with `onclick` attributes now trigger navigation
- [x] **Add device switcher functionality** — Device buttons now update canvas frame class + status text
- [x] **Add view containers to index.html** — `#view-studio`, `#view-project`, `#view-templates`, `#view-components`, `#view-tokens`, `#view-pipeline`
- [x] **Add canvas + palette + layer tree containers** — `#canvas`, `#palette-container`, `#layer-tree-container`, `#prop-list-container`
- [x] **Add toast container** — `#toast-container` for App.toast() messages
- [x] **Fix App.init() graceful degradation** — Subsystems only initialize if their containers exist
- [x] **Fix App.switchView()** — Works with both `.nav-tab` and `[data-nav]` selectors, handles missing status elements
- [x] **Fix App.toast()** — Proper styled toasts with icons, works without container fallback to console
- [x] **Fix App.updateStats()** — Null-safe element access
- [x] **Fix App.bindNavigation()** — Uses delegated event handlers, graceful with missing elements
- [x] **Fix Controls.init()** — Only renders palette/layer tree if containers exist
- [x] **Fix Controls.showProps()** — Null-safe container access, uses `$container` variable
- [x] **Fix Controls.bindEvents()** — Delegated event handlers, null-safe Doc access
- [x] **Fix Canvas.render()** — Null-safe element access, proper fold integration
- [x] **Fix Inspector.init()** — Null-safe element access
- [x] **Fix Inspector.refresh()** — Null-safe element access
- [x] **Fix Inspector.bind()** — Delegated event handlers

### Remaining W3 Work

- [ ] Full round-trip test: load template → render canvas → select block → edit props → undo/redo
- [ ] Device switcher actually resizes canvas frame visually
- [ ] Add block from palette inserts visible element on canvas
- [ ] Layer tree updates when blocks are added/removed
- [ ] Property inspector reflects selected block
- [ ] Save/load document to localStorage (auto-save working)
- [ ] Export HTML/JSON from inspector

## W4 — Pipeline & Deployment

- [ ] Phase modules connected to view system
- [ ] Deployment pipeline UI
- [ ] Vercel deploy integration
- [ ] Preview URLs
- [ ] Rollback actions

## W5 — Full Platform

- [ ] Component documentation
- [ ] Token viewer page
- [ ] Dev handoff
- [ ] Project management
- [ ] Team collaboration

## Cross-Wave

- [x] Set up `vercel.json` for deployment
- [x] Add `README.md` with project overview + run instructions
- [ ] Add error handling: DocError class, graceful degradation
- [ ] Performance: measure fold() time, ensure <16ms for 500 nodes
- [ ] Accessibility: keyboard navigation for canvas, ARIA labels on blocks
