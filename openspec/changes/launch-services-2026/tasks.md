# Tasks: Launch paid service on 23 August 2026

## Research / Red — completed in this specification

- [x] Inspect public landing, generator, Design OS, deployment config, and
  existing OpenSpec work.
- [x] Identify the mismatch between the finished-state claim and W3/W4's open
  validation/deployment work.
- [x] Define a narrow, sellable service and a price/scope boundary.
- [x] Confirm a no-code payment route and preview-deployment workflow from
  primary documentation.

## Validation record — 22 August 2026

- [x] `npm test` passed: 43/43 current Design OS smoke assertions.
- [x] `npm run verify` completed with zero errors and three pre-existing ESLint
  unused-variable warnings in `src/commands.js`, `src/fold.js`, and
  `src/templates.js`.
- [x] `git diff --check` passed for this specification change.

This validates the existing source contract only. It does not validate live
Stripe checkout, a Vercel production deployment, or a client delivery; those
remain release blockers below.

## Green — founder setup (sequential)

### Task 1: Make commercial operations real

**Acceptance criteria:**

- [ ] Stripe has distinct test and live Payment Links for Audit and Sprint.
- [ ] The links collect the required buyer details, issue a receipt, and route
  to an intake form/success page.
- [ ] The operator has a working notification path and a calendar/capacity
  record for no more than five initial Sprint bookings.

**Verification:** Complete both payment flows in test mode; cancel each flow;
submit an intake; confirm notification and buyer-facing next step.

**Dependencies:** Founder approval of the offer, currency, VAT, refund policy,
and legal business details.

### Task 2: Replace service-page information architecture

**Acceptance criteria:**

- [ ] `store.html` leads with the agreed Sprint rather than the generator.
- [ ] Copy, CTAs, and prices match `proposal.md` exactly.
- [ ] The generator is explicitly exploratory and cannot promise deployment.
- [ ] Claims unsupported by evidence are removed or qualified.

**Verification:** `npm test`, `npm run verify`, manual desktop/mobile keyboard
walkthrough, and line-by-line claim review against this spec.

**Dependencies:** Task 1 provides live destinations; implementation must not
embed secrets.

### Task 3: Establish delivery proof

**Acceptance criteria:**

- [ ] One representative Sprint is delivered through the documented intake →
  preview → feedback → handoff sequence.
- [ ] The final page has a recorded preview URL, production URL or source ZIP,
  acceptance sign-off, and rollback/ownership note.
- [ ] The operator records actual elapsed time and deviations from scope.

**Verification:** Review the delivery checklist with the buyer and record the
evidence in a dated launch log.

**Dependencies:** Tasks 1–2 and a paying/approved pilot client.

## Checkpoint: before publishing

- [ ] Founder has approved price, terms, capacity, VAT/refund language, and
  all payment destinations.
- [ ] `npm test` passes.
- [ ] `npm run verify` passes.
- [ ] Stripe test checkout, intake, notification, preview deployment, and
  production deployment have been exercised by a human.
- [ ] No public CTA reaches a stub, alert, fake deployment, or unowned form.

## Deferred Design OS work — explicitly not customer promise

- [ ] W3 full template → canvas → edit → undo/redo round trip.
- [ ] Visual device resize, visible palette insertion, layer-tree sync,
  property reflection, autosave, and validated export.
- [ ] W4 Vercel integration, preview URLs, rollback actions, and deployment
  history.
- [ ] Performance and accessibility evidence for the Design OS.

These map to `openspec/changes/build-design-os-platform/tasks.md`; ownership
and verification must be added there before `/design` is marketed as a product.
