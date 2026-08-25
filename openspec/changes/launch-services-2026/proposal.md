# Proposal: BlueRedPurple launch service — 23 August 2026

## Decision

**BlueRedPurple launches as a productized launch-page studio, not as a
self-serve AI website builder.** The Design OS remains the internal operating
system that makes the service fast, consistent, and demonstrable. It is not a
customer promise until its save, export, deployment, and accessibility paths
have been verified end to end.

The public proposition is: **a focused, production-ready launch page for a
real offer, delivered in one business day once the brief and deposit are in.**

This is credible from the current product: it can generate directions and
produce downloadable HTML, while a human can review, refine, and deploy. It
does not claim autonomous deployment, unlimited revision, or a completed
self-serve product.

## Why now

The current public landing page describes a JIT agency but leads with a
generator and makes unproven claims: "one click" deployment, unlimited
iterations, Lighthouse 100, and a 24-hour average. Its pricing ($1,500 / $5,000
/ custom) has no purchase or intake path. This asks visitors to believe the
tool instead of making a bounded service easy to buy.

The fastest path to revenue is a narrow outcome with clear inputs, capacity,
and acceptance: one launch page, a live URL, and source handoff. Stripe
Payment Links can take one-off and recurring payments without building billing
first; Vercel's Git integration can create a preview for each push and a
production deployment on the chosen production branch. See
[Stripe Payment Links](https://docs.stripe.com/no-code/payment-links?locale=en-GB)
and [Vercel Git deployments](https://vercel.com/docs/git).

## Launch offer and price card

All prices are **EUR, excluding VAT where applicable**, and paid by Stripe
Payment Link. They are intentional launch prices, not claims about a universal
market rate.

| Offer | Start charging | What the buyer receives | Boundary |
| --- | ---: | --- | --- |
| Launch-page audit | EUR 350 | 45-minute working session, a conversion/structure brief, and a fixed sprint recommendation within one business day | No design or code; fee is credited if a Sprint is booked within 14 days |
| Launch-page Sprint | EUR 1,750 | One responsive launch page, one selected direction, supplied copy/media placed, two consolidated revision rounds, deploy to client-owned Vercel (or static handoff), source ZIP | 50% to book / 50% before production handoff; one business day begins only after complete intake and deposit; integrations, CMS, ecommerce, custom illustration, copywriting, and legal/compliance review are separate |
| Launch Desk | EUR 2,400 / month | Two reserved launch-page or campaign-update slots per month, one planning call, priority response within one business day | 3-month initial term, one active request at a time; unused capacity does not roll over; non-page engineering is quoted separately |
| Campaign system | From EUR 4,500 | A scoped follow-on: 3–5 campaign pages or a reusable page system | Quote only after Sprint or Audit; not available as a checkout product tomorrow |

**Tomorrow's sellable inventory:** five Sprint slots in the first 30 days and
up to two Launch Desk clients. Do not sell “unlimited iterations,” “enterprise
ready,” or autonomous deployment. The capacity limit protects the 24-hour
promise and makes delivery observable.

## Public customer journey

1. Visitor understands the outcome, who it is for, the price from, and the
   one-business-day condition above the fold.
2. Visitor chooses **Book a EUR 350 audit** or **Reserve a EUR 1,750 Sprint**.
3. Stripe takes payment; the success page sends the buyer to a short intake
   form and gives the business a notification.
4. A human confirms the brief and delivery window. If the brief is incomplete,
   the clock has not started.
5. BlueRedPurple sends a Vercel preview (or hosted static preview), collects
   one consolidated feedback round, then ships and hands over source.

The existing generator moves below the offer as **"Try a direction"**: a
no-account exploration aid whose output is explicitly a starting point, not a
contractual deliverable. It never contains a production-deploy CTA.

## What changes

- Reframe `store.html` around the paid service, not the generator.
- Replace every unverified or unlimited performance/deployment claim with an
  observable service commitment and explicit boundaries.
- Add a two-offer payment/intake path using externally hosted Stripe Payment
  Links; keep Stripe secrets and payment processing out of this repository.
- Keep `/design` as a private/internal demo surface until the open Design OS
  tasks are verified.
- Adopt the installed Scandinavian design direction for the service page:
  neutral, calm chrome; one restrained primary action; left-aligned commercial
  hierarchy; no decorative gradient/template wall. Product output and the
  BlueRedPurple mark may retain expressive colour where it is meaningful.

## Non-goals for tomorrow

- No SaaS subscriptions, customer accounts, self-serve project management, or
  automated project fulfilment.
- No in-repository card forms, webhook processing, tax automation, or CRM.
- No claim that generated HTML is accessible, SEO-ready, or Lighthouse-perfect
  until each client deliverable has been reviewed and measured.
- No new Design OS feature work under this change.

## Reconciliation with `build-design-os-platform`

The existing change is useful as the internal-service vision, but its status
is stale: `spec.md` says “Implementation Complete,” while `tasks.md` still
marks W3 in progress and lists unverified canvas round trips, autosave, export,
deployment, previews, rollback, performance, and accessibility. Treat those
items as **deferred from the commercial launch**, not completed.

The only verified signal available in this repository at spec time is the
source-level smoke-test contract. Before public launch, run `npm test`,
`npm run verify`, and a real preview/deployment check. Record results in this
change's tasks; do not silently promote the internal OS to a customer feature.
