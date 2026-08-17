# Spec: BlueWorldAndRed Digital Design OS

## ADDED Requirements

### REQ-001: Document IR Parsing

SHALL parse a JSON document into an in-memory node tree.

GIVEN a valid JSON document with `id`, `kind`, `props`, `children`
WHEN `Doc.load(json)` is called
THEN `Doc.current` equals the parsed node tree AND `Doc.log` contains one `load` event

GIVEN a JSON document with missing required fields (`id`, `kind`)
WHEN `Doc.load(json)` is called
THEN it SHALL throw a `DocError` naming the missing field

---

### REQ-002: Fold Rendering

SHALL render any document IR into DOM elements.

GIVEN a loaded document with a `section` containing `text` and `button` children
WHEN `fold(Doc.current)` is called
THEN the returned element tree matches the document structure AND each element has `data-id` and `data-kind` attributes

GIVEN a document node with `text` content
WHEN `fold(node)` is called
THEN the rendered element's `textContent` equals the node's `text` value

GIVEN a document node with CSS custom property tokens in `props`
WHEN `fold(node)` is called
THEN the rendered element's `style` contains the resolved custom properties

---

### REQ-003: Event Sourcing

SHALL maintain an append-only event log for all document mutations.

GIVEN a loaded document
WHEN `Doc.apply({ type: "set", id: "txt-head", key: "size", val: "lg" })` is called
THEN `Doc.log` gains one event AND `Doc.pointer` increments AND `Doc.current` reflects the change

GIVEN a document with 3 events applied
WHEN `Doc.undo()` is called
THEN `Doc.pointer` decrements AND `Doc.current` reverts to the state before the last event

GIVEN an undone state
WHEN `Doc.redo()` is called
THEN `Doc.pointer` increments AND `Doc.current` re-applies the event

---

### REQ-004: Command Registry

SHALL dispatch named commands that produce events.

GIVEN a command `"text:set"` registered in `Commands`
WHEN `run("text:set", "txt-head", "Hello")` is called
THEN a `text` event is applied to the document AND the canvas re-renders

GIVEN a command `"block:add"` targeting a parent node
WHEN `run("block:add", "sec-hero", "text")` is called
THEN a new `text` node with a generated id is appended to `sec-hero.children`

GIVEN a command `"block:move"` targeting a node
WHEN `run("block:move", "txt-sub", 0)` is called
THEN the node is repositioned to index 0 within its parent

---

### REQ-005: Visual Canvas (Front Door)

SHALL provide a click-to-edit visual interface over the rendered document.

GIVEN a rendered canvas
WHEN the user clicks a `text` block
THEN the text becomes editable (contentEditable=true) AND the block shows a selection border

GIVEN an editable text block
WHEN the user types and blurs
THEN a `text` event is applied AND the canvas re-renders non-destructively

GIVEN a rendered canvas with multiple blocks
WHEN the user drags a block to a new position
THEN a `move` event is applied AND the DOM reorders to match

---

### REQ-006: JSON Inspector (Back Door)

SHALL provide a raw JSON editor that edits the same document state.

GIVEN a loaded document
WHEN the user opens the inspector
THEN the textarea shows `JSON.stringify(Doc.current, null, 2)`

GIVEN the inspector with modified valid JSON
WHEN the user clicks "Apply"
THEN `Doc.load(newJson)` is called AND the canvas re-renders

GIVEN the inspector with invalid JSON
WHEN the user clicks "Apply"
THEN an error message is shown AND the document is unchanged

---

### REQ-007: Token Scale

SHALL resolve all visual properties from a closed token scale.

GIVEN a node with `props: { size: "xl" }`
WHEN rendered
THEN the element's `font-size` equals `var(--t7)` (48px)

GIVEN a node with `props: { pad: "lg" }`
WHEN rendered
THEN the element's `padding` equals `var(--s5)` (64px)

GIVEN a node with an unrecognized token value
WHEN rendered
THEN the property falls back to its initial value AND a console warning is emitted

---

### REQ-008: Persistence (PHP API)

SHALL persist documents to the server and retrieve them.

GIVEN a document in memory
WHEN `save("page-home")` is called
THEN a POST to `/api/doc.php` with the JSON body succeeds AND the file `data/pages/page-home.json` contains the document

GIVEN a saved document `page-home.json`
WHEN `load("page-home")` is called
THEN a GET to `/api/doc.php?page=page-home` returns the JSON AND `Doc.current` is populated

---

### REQ-009: Agentic Phase Pipeline

SHALL execute deterministic phase modules in sequence.

GIVEN a project brief (JSON with client info, goals, constraints)
WHEN `phase.discover(brief)` is called
THEN it returns a project spec (JSON with sections, blocks, tokens)

GIVEN a project spec
WHEN `phase.design(spec)` is called
THEN it returns a Document IR ready for the canvas

GIVEN a Document IR
WHEN `phase.build(doc)` is called
THEN it returns a deployable artifact (HTML string or file set)

GIVEN a deployable artifact
WHEN `phase.ship(artifact)` is called
THEN it triggers deployment AND returns a live URL

---

### REQ-010: Shipping Pyramid Layers

SHALL support incremental capability activation per wave.

GIVEN W0 (Kernel only)
WHEN the app loads
THEN `fold()` works on raw JSON AND no UI chrome is rendered

GIVEN W1 (Static)
WHEN the app loads
THEN a pre-built landing page renders from a static document AND no editing is available

GIVEN W2 (Interactive)
WHEN the app loads
THEN the canvas is editable AND the inspector is available AND commands dispatch

GIVEN W3 (Factory)
WHEN the app loads
THEN the phase navigator is visible AND each phase module executes deterministically

GIVEN W4 (Full OS)
WHEN the app loads
THEN all features are active AND project management is available AND deployment is wired
