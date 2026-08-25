# Design: a service company in front, an operating system behind

## Positioning architecture

```
Qualified visitor
       |
       v
Outcome + fixed scope + price
       |
       +-- Audit (EUR 350)  --> Stripe --> Intake --> Human confirmation
       |
       +-- Sprint (EUR 1,750) -> Stripe --> Intake --> Preview --> Handoff
       |
       `-- Larger need --> contact --> scoped proposal

Internal only: Design OS -> directions -> production review -> client delivery
```

The important inversion is that the operating system supports delivery; it no
longer competes with the offer for the visitor's attention.

## Page composition

1. **Hero:** “Launch a page that makes the offer clear.” A short proof-led
   subhead, EUR 1,750 starting point, delivery condition, and two actions.
2. **What ships:** one visual example or representative output, then the five
   tangible deliverables. This replaces generic capability cards.
3. **How the one-day Sprint works:** brief → first direction → consolidated
   feedback → human deployment/handoff. State where the clock starts.
4. **Fit and boundaries:** who it helps, what it does not include, and why the
   service stays narrow. This is sales qualification, not fine print.
5. **Pricing:** Audit and Sprint in one direct comparison; Launch Desk as an
   application path. Avoid a three-card SaaS-plan layout.
6. **Try a direction:** current generator, framed as exploratory, with clear
   output limitations and a route back to the Sprint.
7. **FAQ and contact:** VAT, NDA, domain/deployment, accessibility review,
   revision policy, and a procurement escape route.

## Visual system decision

Use the Scandinavian skill's **commercial/editorial** mode. The current page's
green, amber, blue, red, purple gradients, marquee, noise, centrally aligned
chapter copy, and many equal-weight cards obscure the buying decision. The
replacement uses neutral service chrome, whitespace for chapters, and a single
primary action. This is a hierarchy correction, not a broad rebrand: generated
page previews may remain expressive, and an established BlueRedPurple mark may
retain its colour.

## Content rules

- Write commitments as terms that can be checked: “two consolidated revision
  rounds,” not “iterate until pixel-perfect.”
- State client responsibility near the promise: supplied copy/assets and a
  complete intake are required for the one-business-day window.
- Use “from” only for variable follow-on work. The Sprint price is fixed.
- Do not publish customer-count, delivery-time, or quality numbers unless the
  operator can show their basis.
- The most prominent CTA routes to payment only after the buyer can see scope
  and price; no fake deployment buttons.
