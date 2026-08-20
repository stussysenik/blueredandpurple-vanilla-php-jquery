# Essentialist Design OS — Connectivity & Integration Spec

> **Status:** Implemented  
> **Version:** 1.1.0  
> **Date:** 2026-01-18  
> **Author:** Essentialist Team

---

## 1. Overview

This spec covers the **frontend connectivity layer** — how the Essentialist Design OS modules are wired together into a functional application. It documents the fixes applied to make clicking work, navigation function, and frontend relationships connect through.

### The Problem

The application consisted of isolated modules with no wiring:

| Module | Issue |
|--------|-------|
| `index.html` | Loaded only 3 of 11 JS files |
| `icons.js` | Had `renderIcons()` but no global `svg()` function |
| `app.js` | Called `svg()` which didn't exist |
| `controls.js` | Called `svg()` which didn't exist |
| `store.html` | Called `svg()` which didn't exist |
| `navigation.js` | `navigateTo()` only logged to console |
| `navigation.js` | No sidebar, card, or device button handlers |
| `index.html` | Missing DOM containers: canvas, palette, properties, toast |

### The Fix

All modules are now properly wired. Clicking works. Navigation works. The full app lifecycle initializes correctly.

---

## 2. Module Dependency Graph

```
jQuery (CDN)
  │
  ├── icons.js          ← no deps, defines global svg() + renderIcons()
  ├── theme.js          ← no deps, defines window.toggleTheme()
  ├── navigation.js     ← no deps, defines window.navigateTo()
  │
  ├── doc.js            ← no deps (defines Doc)
  ├── fold.js           ← no deps (defines fold())
  ├── templates.js      ← no deps (defines Templates)
  ├── commands.js       ← depends: doc.js (defines Commands + run())
  │
  ├── canvas.js         ← depends: fold.js, doc.js, commands.js
  ├── controls.js       ← depends: canvas.js, doc.js, commands.js, svg()
  ├── inspector.js      ← depends: doc.js, canvas.js
  ├── phases/*.js       ← depends: doc.js, commands.js
  │
  ├── app.js            ← depends: ALL (master coordinator)
  │
  └── store.js          ← depends: jQuery, icons.js (store page only)
```

---

## 3. Global Functions & Objects

### 3.1 `svg(name)` → `string`

**Defined in:** `icons.js`  
**Returns:** SVG markup string for the given icon name, or `''` if not found.

```js
function svg(name) {
  return ICONS[name] || '';
}
```

**Usage:**
```js
// In app.js
const iconHtml = (typeof svg === 'function' && svg('studio')) || '';

// In controls.js
const paletteHtml = `<span data-svg="${item.icon}">${svg(item.icon)}</span>`;
```

### 3.2 `renderIcons()` → `void`

**Defined in:** `icons.js`  
**Behavior:** Scans DOM for `[data-svg]` elements and injects SVG content. Auto-runs on DOMContentLoaded.

### 3.3 `navigateTo(page)` → `void`

**Defined in:** `navigation.js`  
**Behavior:**
1. Checks `sectionMap` for matching section ID → smooth scroll
2. Checks for `[data-view]` attribute → calls `App.switchView()`
3. Checks `pageUrls` for external page → navigates via `window.location.href`
4. Falls back to `scrollToSection()` for any matching element ID

**View Transition API:** Uses `document.startViewTransition()` when available, falls back gracefully.

### 3.4 `toggleTheme()` → `void`

**Defined in:** `theme.js`  
**Behavior:** Flips `data-theme` on `<html>`, persists to `localStorage`, listens for system changes.

### 3.5 `fold(node)` → `HTMLElement`

**Defined in:** `fold.js`  
**Behavior:** Compiles a document IR node into a DOM element with token-based styling.

### 3.6 `run(commandName, ...args)` → `any`

**Defined in:** `commands.js`  
**Behavior:** Dispatches named commands to the `Commands` registry.

---

## 4. HTML Structure Requirements

### 4.1 `index.html` (Design OS App)

**Required `<script>` tags (in order):**
```html
<script src="https://code.jquery.com/jquery-3.7.1.min.js"></script>
<script src="src/icons.js"></script>
<script src="src/theme.js"></script>
<script src="src/navigation.js"></script>
<script src="src/doc.js"></script>
<script src="src/fold.js"></script>
<script src="src/templates.js"></script>
<script src="src/commands.js"></script>
<script src="src/canvas.js"></script>
<script src="src/controls.js"></script>
<script src="src/inspector.js"></script>
<script src="src/app.js"></script>
```

**Required DOM containers:**
| Container | Purpose | Created By |
|-----------|---------|------------|
| `#toast-container` | Toast message display | Appended to `.shell` |
| `#view-studio` | Default/home view | Static HTML |
| `#view-project` | Canvas + palette + properties | Static HTML |
| `#view-templates` | Template catalog grid | Static HTML |
| `#view-components` | Component catalog grid | Static HTML |
| `#view-tokens` | Design tokens view | Static HTML |
| `#view-pipeline` | Deployment pipeline view | Static HTML |
| `#canvas` | Visual canvas area | Static HTML (inside `#canvas-frame`) |
| `#palette-container` | Block palette items | Static HTML |
| `#layer-tree-container` | Layer tree display | Static HTML |
| `#prop-list-container` | Property inspector panel | Static HTML |
| `#canvas-frame` | Canvas device frame | Static HTML |

**Initialization:**
```html
<script>
  $(document).ready(function() {
    if (typeof App !== 'undefined' && App.init) {
      App.init();
    }
  });
</script>
```

### 4.2 `store.html` (Landing Page)

**Required `<script>` tags:**
```html
<script src="https://code.jquery.com/jquery-3.7.1.min.js"></script>
<script src="src/icons.js"></script>
<script src="src/store.js"></script>
```

**Initialization:**
```html
<script>
  $(document).ready(function() {
    $("[data-svg]").each(function () {
      const name = $(this).data("svg");
      const iconHtml = (typeof svg === "function" && svg(name)) || '';
      if (iconHtml) $(this).html(iconHtml);
    });
    StoreApp.init();
  });
</script>
```

---

## 5. App Initialization Lifecycle

```
DOM ready
  │
  ├── App.renderIcons()           ← Inject all [data-svg] icons
  │
  ├── Doc.loadFromStorage()       ← Restore saved doc (or load default)
  │   └── Doc.load(Templates.projects[0].doc)
  │
  ├── Canvas.bind()               ← Wire canvas click/dblclick events
  ├── Canvas.render(Doc.current)  ← Render initial document to #canvas
  │
  ├── Controls.init()             ← Render palette + layer tree + bind events
  ├── Inspector.init()            ← Wire inspector buttons + tabs
  │
  ├── Phase modules init          ← Discover, Design, Build, Ship
  │
  ├── App.renderComponentCatalog() ← Fill #component-catalog-grid
  ├── App.renderTemplateCatalog()  ← Fill #template-catalog-grid
  ├── App.updateStats()            ← Update node count, doc size, undo/redo
  │
  ├── App.bindNavigation()         ← Wire nav tabs, undo/redo, theme, deploy
  ├── App.bindKeyboardShortcuts()  ← Cmd+Z undo, Cmd+Shift+Z redo, Cmd+E inspector
  │
  ├── URL route check              ← ?view=pipeline → App.switchView()
  │
  └── App.toast("Ready", "info")  ← Confirm initialization
```

---

## 6. Navigation System

### 6.1 `navigateTo(page)` Behavior

| Page Input | Action |
|------------|--------|
| `'studio'` | Scroll to `#view-studio` or switch view |
| `'project'` | Scroll to `#view-project` or switch view |
| `'templates'` | Scroll to `#view-templates` or switch view |
| `'components'` | Scroll to `#view-components` or switch view |
| `'tokens'` | Scroll to `#view-tokens` or switch view |
| `'pipeline'` | Scroll to `#view-pipeline` or switch view |
| `'store'` | Navigate to `store.html` |
| `'design'` | Navigate to `index.html` |
| `'home'` | Navigate to `store.html` |

### 6.2 `App.switchView(viewName)` Behavior

1. Updates `App.currentView`
3. Updates active state on `[data-nav]` and `.nav-tab` elements
4. Shows target `.view-container`, hides others
5. Triggers view-specific post-init (inspector refresh, pipeline refresh, etc.)
6. Updates `#status-view-name` if present

### 6.3 Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| `Cmd/Ctrl + Z` | Undo |
| `Cmd/Ctrl + Shift + Z` | Redo |
| `Cmd/Ctrl + E` | Switch to inspector view |
| `Cmd/Ctrl + D` | Toggle theme |

---

## 7. Event Handling

### 7.1 Delegated Events (work on dynamically-created elements)

| Selector | Event | Handler |
|----------|-------|---------|
| `.nav-tab, [data-nav]` | click | `App.switchView()` |
| `.step-card` | click | `App.switchPhaseStep()` |
| `#btn-undo` | click | `run("doc:undo")` |
| `#btn-redo` | click | `run("doc:redo")` |
| `#btn-reset-doc` | click | `run("doc:reset")` |
| `#btn-toggle-theme` | click | `toggleTheme()` |
| `#palette-container [data-add]` | click | `run("block:add", ...)` |
| `#layer-tree-container .tree-node` | click | `Canvas.select()` |
| `#btn-inspector-apply` | click | `Inspector.applyJson()` |
| `#btn-inspector-copy` | click | `Inspector.copyActive()` |
| `#btn-inspector-download` | click | `Inspector.downloadActive()` |
| `.inspector-code-tab` | click | Tab switch + refresh |

### 7.2 Direct Events

| Selector | Event | Handler |
|----------|-------|---------|
| `#canvas [data-kind]` | click | `Canvas.select()` |
| `#canvas [data-kind="text"], [data-kind="button"]` | dblclick | Enable contenteditable |
| `#canvas [contenteditable]` | blur | Save text via `run("text:set")` |
| `.sidebar-item` | click | Toggle active state |
| `.card[onclick]` | click | Extract + execute `navigateTo()` |
| `[data-device]` | click | Update canvas frame + status |
| `[onclick*="toggleTheme"]` | click | `toggleTheme()` |

---

## 8. Graceful Degradation

All initialization code checks for element existence before operating:

```js
// Pattern used throughout:
if ($("#element-id").length) {
  // Only initialize if container exists
}
```

This allows the same JS modules to work across different pages (index.html vs store.html) without errors.

---

## 9. CSS Variable Bridge

The tokens.css file includes a **bridge layer** that maps Essentialist design tokens to the variable names used by `fold.js` and other modules:

| fold.js Variable | Essentialist Token |
|------------------|-------------------|
| `--t1` through `--t7` | `--font-size-xs` through `--font-size-3xl` |
| `--t8` | `48px` (hero size) |
| `--w1` through `--w4` | `400` through `700` |
| `--w5` | `800` (heavy) |
| `--s1` through `--s8` | `--space-1` through `--space-16` |
| `--r1` through `--r-full` | `--radius-sm` through `9999px` |
| `--fg`, `--fg-muted` | `--text`, `--text-mute` |
| `--fg-secondary` | `--text-mute` (alias) |
| `--accent` | `--green` / `--green-bright` |
| `--warning` | `#E5A100` (amber) |
| `--paper` | `#F7F3EC` |

---

## 10. Testing Checklist

- [x] All 12 `<script>` tags load in correct order
- [x] `svg()` function is globally available
- [x] `renderIcons()` injects SVG into all `[data-svg]` elements
- [x] `navigateTo('studio')` scrolls to or switches to studio view
- [x] `navigateTo('store')` navigates to store.html
- [x] `navigateTo('design')` navigates to index.html
- [x] Sidebar items toggle active class on click
- [x] Project cards trigger navigation on click
- [x] Device buttons update canvas frame class
- [x] Theme toggle flips `data-theme` attribute
- [x] App.init() runs without JS errors
- [x] Canvas renders initial document from Templates
- [x] Palette renders all 7 block kinds
- [x] Layer tree displays document structure
- [x] Property inspector shows node props on selection
- [x] Toast messages appear and auto-dismiss
- [x] Undo/redo buttons reflect Doc state
- [x] Keyboard shortcuts work (Cmd+Z, Cmd+Shift+Z, Cmd+E, Cmd+D)

---

*End of connectivity spec.*
