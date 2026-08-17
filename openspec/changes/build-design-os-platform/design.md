# Design: BlueWorldAndRed Digital Design OS

> Translation of Valoric's kernel principles into a boring-stack (PHP/jQuery/vanilla JS) shipping machine.

## Architecture Overview

```
┌─────────────────────────────────────────────────┐
│                    BROWSER                       │
│  ┌───────────────────────────────────────────┐  │
│  │  Canvas (60%) — fold(doc) → DOM          │  │
│  │  ┌─────┐ ┌─────┐ ┌─────┐                 │  │
│  │  │block│ │block│ │block│  ← drag/dock    │  │
│  │  └─────┘ └─────┘ └─────┘                 │  │
│  └───────────────────────────────────────────┘  │
│  ┌──────────────────────┐ ┌──────────────────┐  │
│  │ Controls (30%)       │ │ Status (10%)     │  │
│  │ — props panel        │ │ — doc state      │  │
│  │ — block palette      │ │ — cmd feedback   │  │
│  │ — phase navigator    │ │ — dirty marker   │  │
│  └──────────────────────┘ └──────────────────┘  │
└─────────────────────────────────────────────────┘
         │ AJAX (JSON)
┌─────────────────────────────────────────────────┐
│                    PHP SERVER                     │
│  index.php → router → api/ → file storage        │
│  — serve documents as JSON                        │
│  — persist edits to .json files                   │
│  — static asset delivery                          │
└─────────────────────────────────────────────────┘
```

## The Document IR (Intermediate Representation)

Every page is a plain JSON object. This is the "program" our fantasy VM executes.

```json
{
  "id": "page-home",
  "kind": "page",
  "props": { "title": "Home", "theme": "light" },
  "children": [
    {
      "id": "sec-hero",
      "kind": "section",
      "props": { "pad": "xl", "align": "center" },
      "children": [
        { "id": "txt-head", "kind": "text", "props": { "size": "xl", "weight": "bold" }, "text": "We design." },
        { "id": "btn-cta", "kind": "button", "props": { "variant": "primary", "size": "lg" }, "text": "Start" }
      ]
    }
  ]
}
```

### Node Kinds (7 total — the atomic vocabulary)

| Kind | Purpose | Editable Props |
|---|---|---|
| `section` | Layout container | pad, align, gap, direction |
| `text` | Heading / paragraph / label | size, weight, color, align |
| `image` | Visual asset | src, fit, radius |
| `button` | Call-to-action | variant, size, action |
| `list` | Repeating items | direction, gap |
| `form` | Input collection | action, method |
| `grid` | Column layout | cols, gap |

### The Fold Function

```js
// The entire rendering engine:
function fold(node) {
  const el = document.createElement(node.kind === 'page' ? 'div' : node.kind === 'text' ? 'p' : 'div');
  el.dataset.id = node.id;
  el.dataset.kind = node.kind;
  applyTokens(el, node.props);  // props → CSS custom properties
  if (node.text) el.textContent = node.text;
  if (node.children) node.children.forEach(c => el.appendChild(fold(c)));
  return el;
}
```

One function. Deterministic. Every document renders the same way every time.

## State Management

Single global `Doc` object. Append-only event log. The Valoric kernel principle: `fold(events) → state`.

```js
const Doc = {
  current: null,        // the document IR
  log: [],              // append-only events
  pointer: -1,          // for undo/redo
  
  apply(event) {
    this.log = this.log.slice(0, this.pointer + 1);  // truncate redo
    this.log.push(event);
    this.pointer++;
    this.current = foldEvent(this.current, event);
    render();
  },
  
  undo() { /* reverse log[pointer] */ },
  redo() { /* replay log[pointer+1] */ }
};
```

Event types (the mutation vocabulary):
- `set` — set a prop value on a node
- `add` — append a child node
- `remove` — delete a node
- `move` — reorder/dock a node
- `text` — update text content

## Command Registry

Every user action is a named command. One entry, multiple surfaces (click, keyboard, API).

```js
const Commands = {
  'text:set': (nodeId, value) => Doc.apply({ type: 'text', id: nodeId, value }),
  'prop:set': (nodeId, key, val) => Doc.apply({ type: 'set', id: nodeId, key, val }),
  'block:add': (parentId, kind) => Doc.apply({ type: 'add', parent: parentId, kind }),
  'block:remove': (nodeId) => Doc.apply({ type: 'remove', id: nodeId }),
  'block:move': (nodeId, toIndex) => Doc.apply({ type: 'move', id: nodeId, to: toIndex }),
};
```

## The Token Scale (Design System)

CSS custom properties. No literals at render site. Everything is from a closed scale.

```css
/* 8px grid */
:root { --u: 8px; }

/* Spacing: 4 8 16 24 32 48 64 */
:root { --s1: calc(var(--u)); --s2: calc(var(--u) * 2); --s3: calc(var(--u) * 4); --s4: calc(var(--u) * 6); --s5: calc(var(--u) * 8); --s6: calc(var(--u) * 12); }

/* Type scale: 12 14 16 20 24 32 48 */
:root { --t1: 12px; --t2: 14px; --t3: 16px; --t4: 20px; --t5: 24px; --t6: 32px; --t7: 48px; }

/* Colors: achromatic + 4 crayons */
:root { --bg: #fff; --fg: #111; --muted: #666; --line: #e5e5e5; }
:root { --c1: #2563eb; --c2: #dc2626; --c3: #16a34a; --c4: #d97706; }

/* Weight: 400 600 700 */
:root { --w1: 400; --w2: 600; --w3: 700; }

/* Radius: 0 4 8 16 */
:root { --r1: 0; --r2: 4px; --r3: 8px; --r4: 16px; }
```

## Two Doorways

**Front door (Visual)**: The canvas. Click blocks to select. Click text to edit. Drag to reorder. Visual feedback for everything.

**Back door (Structural)**: The JSON inspector. Read and write the raw document. Syntax-highlighted. Validate on input. Same state, different surface.

Both edit the same `Doc.current`. Changes in either reflect in the other immediately.

## Block Component Library

One set of components. Chrome and creations share it.

```js
const Blocks = {
  section: (node) => el('section', node.props),
  text: (node) => Object.assign(el('p', node.props), { textContent: node.text, contentEditable: isEditing }),
  image: (node) => Object.assign(el('img', node.props), { src: node.props.src }),
  button: (node) => Object.assign(el('button', node.props), { textContent: node.text }),
  list: (node) => el('ul', node.props),
  form: (node) => el('form', node.props),
  grid: (node) => el('div', { ...node.props, class: 'grid' }),
};
```

## Agentic Phases (The Factory Line)

Each phase is a module. The user flows through them like a factory.

| Phase | Module | Input | Output |
|---|---|---|---|
| 1. Discover | `phase-discover.js` | Client brief (JSON) | Project spec |
| 2. Design | `phase-design.js` | Project spec | Document IR (visual draft) |
| 3. Build | `phase-build.js` | Document IR | Deployed artifact |
| 4. Ship | `phase-ship.js` | Deployed artifact | Live URL + client handoff |

Each phase is deterministic: given the same input, it produces the same output. No LLM randomness. Pure functions over documents.

## File Structure

```
blueredandpurple-vanilla-php-jquery/
├── index.php              # Router + entry point
├── api/                   # PHP endpoints
│   ├── doc.php            # GET/POST document CRUD
│   ├── asset.php          # Image upload/serve
│   └── deploy.php         # Vercel deploy trigger
├── data/                  # Document storage
│   └── pages/             # .json page files
├── src/                   # JS modules (vanilla)
│   ├── doc.js             # Document state + event log
│   ├── fold.js            # fold(doc) → DOM renderer
│   ├── commands.js        # Command registry
│   ├── blocks.js          # Block component library
│   ├── canvas.js          # Visual canvas interaction
│   ├── inspector.js       # JSON inspector (back door)
│   ├── controls.js        # Props panel + palette
│   ├── phases/            # Agentic phase modules
│   │   ├── discover.js
│   │   ├── design.js
│   │   ├── build.js
│   │   └── ship.js
│   └── app.js             # Bootstrap + wire everything
├── css/
│   ├── tokens.css         # Design token scale
│   ├── blocks.css         # Block styles
│   ├── chrome.css         # UI chrome (controls, status)
│   └── app.css            # Composition + layout
├── templates/             # PHP templates
│   ├── layout.php
│   ├── canvas.php
│   ├── controls.php
│   └── status.php
└── vercel.json            # Deployment config
```

## Performance Budgets

- First paint: < 1s (critical CSS inline, rest async)
- fold() render: < 16ms for documents < 500 nodes
- Command dispatch: < 50ms (event → state → DOM)
- Total CSS: < 8KB (achromatic, token-based)
- Total JS: < 12KB (jQuery + app modules)

## The Shipping Pyramid (levelsio method)

```
          /\        ← W4: Full service OS (all phases wired)
         /  \
        /    \      ← W3: Agentic phases (factory automation)
       /      \
      /        \    ← W2: Visual-first editing (interactive)
     /          \
    /            \  ← W1: Static landing (content + brand)
   /______________\
  /                \
 /                  \ ← W0: Kernel (IR + fold, no UI)
/____________________\
```

Each wave is shippable. W0 proves the architecture. W1 proves the brand. W2 proves interactivity. W3 proves automation. W4 proves the product vision.
