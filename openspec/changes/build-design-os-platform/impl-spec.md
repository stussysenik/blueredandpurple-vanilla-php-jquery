# BlueWorldAndRed Platform — Implementation Spec

> **Stack:** PHP + jQuery + Vanilla JS · No build step · Ship fast  
> **Design System:** Essentialist (warm paper / ink / green / zero blue-red-purple)  
> **Status:** Approved for implementation  
> **Updated:** 2024-01-16

---

## 1. Architecture Overview

```
├── index.php              ← Router + main app shell
├── store.php              ← Landing/marketing page
├── api/                   ← JSON endpoints (save, load, deploy)
│   ├── save.php
│   ├── load.php
│   └── deploy.php
├── css/
│   ├── tokens.css         ← Design tokens (colors, spacing, type)
│   ├── chrome.css         ← App chrome (topbar, sidebar, panels)
│   ├── store.css          ← Landing page styles
│   └── essentialist.css   ← Shared components (buttons, forms, cards)
├── src/
│   ├── app.js             ← App coordinator, view router, nav
│   ├── icons.js           ← 67 SVG icons, data-svg renderer
│   ├── theme.js           ← Theme toggle + localStorage
│   ├── doc.js             ← Document IR + undo/redo log
│   ├── canvas.js          ← Canvas rendering + interaction
│   ├── controls.js        ← Toolbar, device switcher, actions
│   ├── inspector.js       ← Right panel property editor
│   ├── commands.js        ← Command system (run/undo/redo)
│   ├── fold.js            ← IR → HTML compiler
│   ├── templates.js       ← Seed projects + component library
│   └── phases/            ← Pipeline step logic
│       ├── discover.js
│       ├── design.js
│       ├── build.js
│       └── ship.js
├── data/
│   └── projects/          ← Saved project JSON files
└── templates/             ← PHP partials (header, footer)
```

**No build step.** All JS served as-is. jQuery from CDN. PHP handles routing and API.

---

## 2. Data Model (JSDoc for documentation)

```javascript
/**
 * @typedef {Object} Node
 * @property {string} id        - Unique ID (uuid v4)
 * @property {string} kind      - Block type: section | text | image | button | grid | list | form | card | hero | nav | footer
 * @property {Object} props     - Kind-specific properties
 * @property {Node[]} children  - Child nodes
 * @property {string} [label]   - Optional human label
 */

/**
 * @typedef {Object} Doc
 * @property {string} id        - Document ID
 * @property {string} title     - Project name
 * @property {Node} root        - Root node (always a section)
 * @property {string} device    - Preview device: desktop | laptop | tablet | mobile
 * @property {number} createdAt - Unix timestamp
 * @property {number} updatedAt - Unix timestamp
 */

/**
 * @typedef {Object} Component
 * @property {string} id        - Component ID
 * @property {string} title     - Display name
 * @property {string} category  - Grouping category
 * @property {string} description
 * @property {Node} template    - Insertable node template
 */

/**
 * @typedef {Object} Project
 * @property {string} id
 * @property {string} title
 * @property {string} description
 * @property {Doc} doc          - Full document IR
 */
```

---

## 3. Core Modules

### 3.1 Doc.js — Document State + Undo/Redo

```javascript
const Doc = {
  current: null,      // Doc — active document
  log: [],            // Doc[] — snapshot history
  pointer: -1,        // number — position in log
  MAX_HISTORY: 50,    // number — max snapshots

  /** @param {Doc} doc */
  load(doc, silent = false) { /* replace current, render */ },

  /** @param {string} projectId */
  loadFromStorage() { /* localStorage.getItem → Doc | null */ },

  /** snapshot current state to log */
  pushHistory() { /* deep clone current, push, trim */ },

  undo() { /* pointer--, load log[pointer] */ },
  redo() { /* pointer++, load log[pointer] */ },

  /** Mutate a node in place, then pushHistory + re-render
   *  @param {string} nodeId
   *  @param {(node: Node) => void} mutator */
  update(nodeId, mutator) { /* find node, mutate, history, render */ }
};
```

### 3.2 Commands.js — Command Pattern

```javascript
const Commands = {
  /** @type {Object.<string, Function>} */
  registry: {
    'block:add': (parentId, kind, index) => {},
    'block:remove': (nodeId) => {},
    'block:move': (nodeId, newParentId, newIndex) => {},
    'block:preset': (parentId, template) => {},
    'prop:set': (nodeId, key, value) => {},
    'doc:undo': () => Doc.undo(),
    'doc:redo': () => Doc.redo(),
    'doc:reset': () => {},
  },

  /** @param {string} name @param {...any} args */
  run(name, ...args) { /* execute + pushHistory */ }
};
```

### 3.3 Canvas.js — Render + Interaction

```javascript
const Canvas = {
  selected: null,     // string | null — selected node ID

  /** @param {Doc} doc */
  render(doc) { /* fold(doc.root) → #canvas.innerHTML */ },

  bind() { /* delegated click/keydown on #canvas */ },

  /** @param {string} nodeId */
  select(nodeId) { /* set .selected, show kind label */ },

  /** @param {string} deviceId */
  setDevice(deviceId) { /* update #canvas-frame class */ }
};
```

### 3.4 Fold.js — IR → HTML Compiler

```javascript
const Fold = {
  /** @param {Node} node @returns {HTMLElement} */
  compile(node) {
    // kind → HTML mapping
    // section → <section data-kind="section">
    // text → <p data-kind="text" contenteditable>
    // image → <img data-kind="image" src="...">
    // button → <button data-kind="button">
    // etc.
    // recursively compile children
  }
};
```

---

## 4. View System

### 4.1 PHP Router (index.php)

```php
<?php
$page = $_GET['page'] ?? 'studio';
$allowed = ['studio', 'pipeline', 'components', 'templates', 'tokens', 'handoff', 'inspector'];
if (!in_array($page, $allowed)) $page = 'studio';
?>
<!DOCTYPE html>
<html lang="en" data-theme="light">
<head>...</head>
<body>
  <div id="app">
    <?php include 'templates/topbar.php'; ?>
    <div id="workspace">
      <div id="view-<?= $page ?>" class="view-container active">
        <!-- View content loaded here -->
      </div>
    </div>
  </div>
  <script>
    App.switchView('<?= $page ?>');
  </script>
</body>
</html>
```

### 4.2 JavaScript Router (app.js)

```javascript
App.switchView = function(viewName) {
  // Update nav active state
  // Show/hide view containers
  // Trigger view-specific init
  // Update URL (pushState, no reload)
  history.pushState(null, '', '?page=' + viewName);
};
```

### 4.3 View Map

| View | Container | Purpose |
|------|-----------|---------|
| Studio | `#view-studio` | Visual canvas + palette + inspector |
| Pipeline | `#view-pipeline` | 4-step deploy pipeline |
| Components | `#view-components` | Component catalog grid |
| Templates | `#view-templates` | Template gallery |
| Tokens | `#view-tokens` | Design token viewer |
| Handoff | `#view-handoff` | Dev handoff preview |
| Inspector | `#view-inspector` | Code/JSON export |

---

## 5. Visual System (Essentialist)

### 5.1 Colors (from tokens.css)

```css
/* Light */
--paper: #F7F3EC;       /* ground */
--ink: #16130F;         /* text */
--accent: #00A95C;      /* green spot */
--highlight: #FFE800;   /* selection */

/* Dark */
[data-theme="dark"] {
  --paper: #16130F;     /* ground */
  --ink: #F7F3EC;       /* text */
  --accent: #00C96A;    /* brighter green */
  --highlight: #FFE800; /* same yellow */
}
```

### 5.2 Chrome Spec

| Element | Spec |
|---------|------|
| Topbar | 48px height, transparent bg, 1px bottom border |
| Sidebar left | 220px, 1px right border, section labels mono 11px |
| Sidebar right | 280px, 1px left border, property inputs mono |
| Canvas frame | max-width 1100px, device classes override |
| Status bar | 26px, mono, faint text |

### 5.3 Spacing Scale

```css
--s-xs: 2px;
--s-1:  4px;
--s-2:  8px;
--s-3:  12px;
--s-4:  16px;
--s-5:  24px;
--s-6:  32px;
--s-7:  48px;
--s-8:  64px;
```

### 5.4 Typography

```css
--font-sans: "Inter", system-ui, sans-serif;
--font-mono: "JetBrains Mono", monospace;
--t1: 11px;   /* labels, tags */
--t2: 12px;   /* body small, inputs */
--t3: 14px;   /* body */
--t4: 16px;   /* h4 */
--t5: 20px;   /* h3 */
--t6: 28px;   /* h2 */
--t7: 36px;   /* h1 */
--w1: 400;    /* regular */
--w2: 500;    /* medium */
--w3: 600;    /* semibold */
--w4: 700;    /* bold */
```

---

## 6. Icon System

Inline SVG via `data-svg` attribute. 67 icons across 6 categories.

```html
<!-- Usage -->
<span data-svg="studio"></span>

<!-- Rendered as -->
<span data-svg="studio">
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
    <path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/>
  </svg>
</span>
```

Render on DOM ready:
```javascript
$('[data-svg]').each(function() {
  const name = $(this).data('svg');
  if (typeof svg === 'function' && svg(name)) $(this).html(svg(name));
});
```

---

## 7. Block Primitives (Kind Registry)

Each block kind maps to a fold function:

| Kind | HTML Output | Props |
|------|-------------|-------|
| `section` | `<section>` | gap, padding, background |
| `text` | `<p contenteditable>` | content, size, weight |
| `image` | `<img>` | src, alt, fit |
| `button` | `<button>` | label, variant |
| `grid` | `<div display:grid>` | columns, gap |
| `list` | `<ul>` | items (array of text) |
| `form` | `<form>` | fields (array) |
| `card` | `<div card>` | title, body |
| `hero` | `<section hero>` | headline, subhead |
| `nav` | `<nav>` | brand, links |
| `footer` | `<footer>` | columns, copyright |

---

## 8. API Endpoints

### api/save.php
```php
<?php
// POST JSON Doc → save to data/projects/{id}.json
$input = json_decode(file_get_contents('php://input'), true);
file_put_contents("data/projects/{$input['id']}.json", json_encode($input));
echo json_encode(['ok' => true]);
```

### api/load.php
```php
<?php
// GET ?id=xxx → return Doc JSON or 404
$id = preg_replace('/[^a-z0-9-]/', '', $_GET['id'] ?? '');
$file = "data/projects/{$id}.json";
if (file_exists($file)) {
  header('Content-Type: application/json');
  readfile($file);
} else {
  http_response_code(404);
  echo json_encode(['error' => 'not found']);
}
```

### api/deploy.php
```php
<?php
// POST → generate static HTML, deploy to Vercel/Netlify
// Return preview URL
```

---

## 9. Theme System

```javascript
// src/theme.js
const Theme = {
  STORAGE_KEY: 'brp-theme',

  init() {
    const saved = localStorage.getItem(this.STORAGE_KEY);
    const system = matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    this.set(saved || system);
  },

  toggle() {
    const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    this.set(next);
  },

  set(theme) {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem(this.STORAGE_KEY, theme);
  }
};
```

---

## 10. Implementation Order

### Sprint 1 — Visual Foundation ✓
- [x] Tokens (colors, spacing, type)
- [x] Icon system (67 icons)
- [x] Theme toggle
- [x] Chrome (topbar, sidebars, statusbar)
- [x] Canvas with device switcher

### Sprint 2 — Core Editing
- [ ] Block palette (drag or click to add)
- [ ] Canvas selection + kind labels
- [ ] Property inspector (edit props live)
- [ ] Undo/redo (Doc.pushHistory)
- [ ] Fold compiler (all 11 block kinds)

### Sprint 3 — Persistence
- [ ] Save/load projects (api/save.php, api/load.php)
- [ ] localStorage auto-save
- [ ] Project list in sidebar
- [ ] Export HTML

### Sprint 4 — Pipeline
- [ ] 4-step pipeline view
- [ ] Deploy endpoint
- [ ] Preview URLs
- [ ] Rollback

### Sprint 5 — Catalog
- [ ] Component library grid
- [ ] Template gallery
- [ ] Token viewer page
- [ ] Handoff preview

---

## 11. File Dependency Graph

```
index.php
  └── templates/topbar.php
  └── css/tokens.css
  └── css/chrome.css
  └── src/icons.js      ← no deps
  └── src/theme.js      ← no deps
  └── src/doc.js        ← no deps (defines Doc)
  └── src/fold.js       ← no deps (pure function)
  └── src/templates.js  ← no deps (static data)
  └── src/commands.js   ← depends: doc.js
  └── src/canvas.js     ← depends: fold.js, doc.js
  └── src/controls.js   ← depends: canvas.js
  └── src/inspector.js  ← depends: doc.js, canvas.js
  └── src/app.js        ← depends: ALL (coordinator)
```

---

## 12. Performance Budgets

| Metric | Target | Hard Limit |
|--------|--------|------------|
| First Paint | < 0.8s | 1.2s |
| Time to Interactive | < 1.5s | 2.5s |
| Total JS (uncompressed) | < 80KB | 120KB |
| CSS (uncompressed) | < 30KB | 50KB |
| Canvas re-render | < 16ms | 32ms |
| Save to server | < 500ms | 1s |

---

## 13. Out of Scope (For Now)

- Real-time collaboration
- Plugin system
- Custom theme colors (enterprise only)
- Version control / branching
- Mobile app
- Desktop app (Electron)
- AI generation features (separate product)

---

*End of spec. Ship it.*
