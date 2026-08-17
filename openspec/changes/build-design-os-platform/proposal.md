# Proposal: BlueWorldAndRed Digital Design OS

## Why

Speed matters. A solo founder with the right primitives can out-deliver a team. This project proves that by building a full 24/7 digital design company OS — "in your pocket" — using only boring tech (PHP, jQuery, vanilla JS). No framework tax. No build step ceremony. Just shipping.

The claim: **essentialist tooling + deterministic architecture = maximum value per line of code.**

## What Changes

We build the blueworldandred.world platform as a LEAN shipping pyramid:

1. **Layer 0 (Kernel)** — The document IR: every page, section, block, and token is a plain JSON shape. One fold function renders any document. This is the "fantasy VM" for websites — a virtual machine where the document is the program.
2. **Layer 1 (Shipping Pyramid Base)** — A static landing page that works. Ships on day one. Proves the domain, the brand, the offer. No JS required.
3. **Layer 2 (Visual-First Mode)** — Inline editing. Click-to-edit text. Drag-to-reorder sections. Live preview. The "v0 modal" experience but lighter.
4. **Layer 3 (Agentic Phases)** — Each design phase (discover → design → build → ship) gets a dedicated module. The user flows through phases like a factory line. Each phase produces deterministic output.
5. **Layer 4 (Service OS)** — The full "design company in your pocket": project briefs, component library, deployment pipeline, client handoff. Everything wired, everything essential.

## Capabilities

- **Atomic Primitives**: 7 block types (section, text, image, button, list, form, grid) composed into any layout. Small algebra, rich output.
- **Parametric Design**: Every property is a named token from a closed scale (8px grid, 12-color palette, 6-type scale). No literals at render time.
- **Two Doorways**: Visual canvas (front door) + JSON inspector (back door). Both edit the same document.
- **60/30/10 Split**: 60% canvas, 30% controls, 10% status. Proportional, never arbitrary.
- **Everything is a Block**: One component library for chrome and creations. Draggable, dockable, composable.
- **Shipping Pyramid**: Ship at every layer. Layer 0 works alone. Layer 4 is the vision. Each layer is a complete product.

## Non-Goals

- No canvas renderer (SVG/WebGL). HTML/CSS is the scene graph.
- No real-time collaboration (single-user, local-first).
- No AI code generation (agentic phases are deterministic modules, not LLM prompts).
- No mobile app (responsive web only).
- No CMS for end-users (this is the design team's tool, not the client's).

## Decisions

- **D001**: PHP for routing + SSR. No framework. Plain `index.php` with query-param routing.
- **D002**: jQuery for DOM. It's already everywhere, it's fast, and it's enough.
- **D003**: Vanilla JS for state and logic. One global `Doc` object. One `fold()` render function.
- **D004**: CSS custom properties for tokens. No preprocessor. No Tailwind.
- **D005**: JSON documents stored in `.json` files. No database for documents. Flat files are the DB.
- **D006**: Vercel deployment via `vercel.json` rewrites. PHP on Vercel via serverless functions or traditional hosting with proxy.
- **D007**: The shipping pyramid is the development order. Ship Layer 0 before Layer 1. Each layer is a complete, demoable product.

## Wave Board

| Wave | Layer | Deliverable | Shippable? |
|---|---|---|---|
| W0 | 0 | Kernel: Doc IR + fold + render | Yes (headless) |
| W1 | 1 | Static landing page + brand | Yes (public) |
| W2 | 2 | Visual-first inline editing | Yes (interactive) |
| W3 | 3 | Agentic phase pipeline | Yes (factory) |
| W4 | 4 | Full service OS | Yes (product) |
