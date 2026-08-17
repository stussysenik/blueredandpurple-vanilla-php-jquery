# Tasks: BlueWorldAndRed Digital Design OS

## W0 — Kernel (Ship First)

- [ ] Create `index.php` with query-param routing (`?page=home`, `?route=api`)
- [ ] Create `src/doc.js` — Document class with `load()`, `apply()`, `undo()`, `redo()`, event log
- [ ] Create `src/fold.js` — `fold(node)` function that renders IR → DOM
- [ ] Create `src/commands.js` — Command registry with `text:set`, `prop:set`, `block:add`, `block:remove`, `block:move`
- [ ] Create `css/tokens.css` — Full token scale (spacing, type, color, weight, radius)
- [ ] Create `data/pages/sample.json` — A sample document IR (landing page with hero, features, cta)
- [ ] **Gate**: Load sample.json via JS, fold it into `#canvas`, verify structure matches

## W1 — Static Landing (Ship Second)

- [ ] Create `templates/layout.php` — HTML shell with critical CSS inline
- [ ] Create `templates/canvas.php` — Server-side rendered landing from document IR
- [ ] Create `templates/controls.php` — Empty control shell (placeholder for W2)
- [ ] Create `templates/status.php` — Empty status shell (placeholder for W2)
- [ ] Create `css/blocks.css` — Block-level styling (section, text, image, button, list, form, grid)
- [ ] Create `css/chrome.css` — UI chrome (60/30/10 layout, panel styling)
- [ ] **Gate**: `index.php` serves a working landing page at `http://localhost:8000`

## W2 — Visual-First Editing (Ship Third)

- [ ] Create `src/canvas.js` — Click-to-edit, drag-to-reorder, selection management
- [ ] Create `src/inspector.js` — JSON back door with validate/apply
- [ ] Create `src/controls.js` — Props panel (token dropdowns), block palette (drag new blocks)
- [ ] Create `src/app.js` — Bootstrap: load doc, wire commands, init canvas + inspector
- [ ] Create `api/doc.php` — GET returns document JSON, POST saves document
- [ ] **Gate**: Edit text inline, add a block, reorder, undo/redo — all reflected in both canvas and inspector

## W3 — Agentic Phases (Ship Fourth)

- [ ] Create `src/phases/discover.js` — Brief → Spec transform
- [ ] Create `src/phases/design.js` — Spec → Document IR transform
- [ ] Create `src/phases/build.js` — Document IR → HTML string transform
- [ ] Create `src/phases/ship.js` — HTML → Deploy trigger (Vercel API or git push)
- [ ] Create phase navigator UI in controls panel
- [ ] **Gate**: Run full pipeline: brief → spec → document → HTML → deployment URL

## W4 — Full Service OS (Ship Fifth)

- [ ] Add project management (multiple documents, project switcher)
- [ ] Add component library (save/load reusable block groups)
- [ ] Add client handoff mode (read-only share link)
- [ ] Add deployment history + rollback
- [ ] Add Vercel deploy config (`vercel.json`)
- [ ] **Gate**: Full round-trip — create project → design → build → ship → live URL

## Cross-Wave (Do During Any Wave)

- [ ] Set up `vercel.json` for deployment
- [ ] Add `README.md` with project overview + run instructions
- [ ] Add error handling: DocError class, graceful degradation
- [ ] Performance: measure fold() time, ensure <16ms for 500 nodes
- [ ] Accessibility: keyboard navigation for canvas, ARIA labels on blocks
