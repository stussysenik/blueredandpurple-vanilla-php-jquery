# Spec: BlueRedPurple paid launch service

> **Status:** Proposed — requires founder approval before implementation
> 
> **Launch target:** 23 August 2026, Europe/Prague

## Objective

Convert qualified visitors into paid, bounded launch-page engagements. The
primary customer is a founder, consultant, or small B2B team with a specific
offer to launch, credible supplied material, and a need for a better public
page in days rather than a multi-week brand project.

Success is not generator usage. Success is a buyer completing payment and
intake, receiving a human-confirmed delivery window, and being handed a live
page or static source within the agreed scope.

## Assumptions needing approval

1. BlueRedPurple can legally invoice in EUR and can use Stripe in its business
   jurisdiction.
2. A founder/operator is available to fulfil and review the first five Sprints.
3. Client-owned Vercel access is preferred; a static source handoff is the
   fallback when access is unavailable.
4. The company will provide an intake-form destination, two Stripe Payment
   Link URLs, and a business email before publication.

If any assumption is false, retain the service positioning but replace the
affected operational detail before publishing.

## Service requirements

### Offer clarity

- The hero names the Launch-page Sprint, price (EUR 1,750), core outcome, and
  the condition for one-business-day delivery.
- The page shows the Audit and Sprint as the only two direct checkout choices.
- The Launch Desk is visible only as an apply/contact option; Campaign system
  is a follow-on scope, not a same-day checkout choice.
- Each offer states inclusions, exclusions, revision count, payment schedule,
  delivery condition, and ownership/handoff terms in plain language.

### Conversion path

- “Book audit” and “Reserve sprint” route to separate Stripe Payment Links.
- A booked buyer reaches a short intake form containing: contact details,
  company/offer, audience, URL/domain, required CTA, supplied copy/assets,
  brand constraints, deployment access preference, and launch deadline.
- The success state sets the expectation that delivery begins only after a
  human confirms that intake is complete.
- The site supplies a contact escape route for procurement, VAT invoices, NDA,
  or scope questions.

### Honest product framing

- The generator is labelled exploratory and sits after the paid service path.
- “Deploy” in public-facing copy means a human-operated final delivery, never
  a one-click promise from the generator.
- Remove or qualify any claim that cannot be demonstrated in a current client
  workflow, including unlimited iterations, 24-hour averages, Lighthouse 100,
  automatic edge deployment, and “enterprise ready.”
- `/design` is not linked as a customer product until its W3/W4 obligations
  have direct validation evidence.

### Scandinavian commercial direction

- The page is a sequence of clear chapters: offer → proof/process → fit and
  boundaries → price/checkout → exploratory generator → FAQ/contact.
- Text is left-aligned except a deliberate isolated closing lockup. Use a
  neutral black/white ink ladder and 8px spacing rhythm; avoid decorative
  gradients, noise, marquees, icon spectacle, and repeated bordered cards.
- Use one well-made sans family already present, or Inter Variable if no
  suitable family is available. Do not make typography a new brand project.
- Use a single consistently styled primary CTA. Preserve expressive colour in
  genuine generated-output previews and an established brand mark only.
- Respect keyboard focus, contrast, semantic heading order, and touch targets.

## Commands and validation

```bash
npm test
npm run verify
php -S localhost:8080
```

Manual launch validation:

1. Test each Stripe link in Stripe test mode, including cancellation and
   successful completion.
2. Submit the intake form and confirm operator notification plus buyer receipt.
3. Publish a Vercel preview and production deployment; save the URLs and
   rollback method in the delivery checklist.
4. Check both checkout routes and contact escape route on a 375px viewport and
   a desktop viewport with keyboard-only navigation.

## Boundaries

- **Always:** collect a complete brief, confirm the delivery window, use a
  client-approved domain/access path, and review each final page before handoff.
- **Ask first:** discounts, a deadline shorter than one business day, any
  custom integration, hosting on BlueRedPurple-owned accounts, or a scope that
  exceeds one page.
- **Never:** store card data, expose payment/provider secrets, promise legal or
  accessibility compliance without review, or start production work from an
  incomplete intake.

## Success criteria

- A qualified buyer can understand exactly what EUR 1,750 buys in under one
  minute and reach checkout in one click.
- A paid buyer has a complete handoff from payment to intake to confirmation.
- All explicit product claims have direct evidence or are removed/qualified.
- The launch page and its links pass the commands and manual checks above.
- The related Design OS's unfinished work is recorded here as deferred rather
  than represented as a live client capability.
