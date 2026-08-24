# VAULTED Production Policy Design

## Scope

Rewrite every customer-facing policy and commerce-status message as a formal United
States storefront. Customer-visible copy must not contain `demo`, `frontend demo`,
`pre-launch`, `before launch`, `not active in this demo`, or similar internal-state
language.

Internal safety gates remain in place and are not customer-visible.

## Confirmed operating terms

- Market: United States; currency: USD.
- Order processing: 1–3 business days.
- Estimated transit: 3–8 business days after processing.
- Return request window: 7 calendar days after delivery.
- Eligible returns: unused, undamaged, complete and in original packaging, with proof
  of purchase.
- Seller-paid return shipping: damaged, defective or incorrect items.
- Customer-paid return shipping: preference, fit or compatibility returns.
- Refund timing: 5–10 business days to the original payment method after receipt and
  inspection.
- Accepted payment marks: Visa, Mastercard, American Express, PayPal and Apple Pay.

## Policy set

Retain Privacy, Cookies, Terms, Shipping, Returns, Accessibility, Warranty & Care and
Intellectual Property. Add Orders & Cancellations and Payment & Security.

Privacy must disclose actual current browser-storage behavior, data categories,
purposes, retention principles, service-provider disclosure, security limitations,
children's privacy, U.S. state rights, GPC handling and request routes without claiming
that VAULTED sells personal information.

Terms must cover account responsibility, product information, order acceptance,
pricing, taxes, prohibited use, third-party marks, warranty boundaries, liability,
changes, severability and applicable-law limitations without inventing a governing
state, arbitration clause or legal entity.

## Content constraints

- Use `VAULTED` as the public brand name. Do not invent a company suffix, address,
  telephone number, registered agent or support email.
- Do not promise a specific carrier, free shipping, international delivery, warranty,
  response SLA or chargeback outcome.
- Do not describe local browser storage as server-side account or order storage.
- Contact, account and tracking screens use formal customer language while preserving
  their current frontend behavior.
- Missing legal-entity and contact facts remain a launch-blocking internal risk and are
  reported to the owner, not printed as placeholder copy on customer pages.

## Verification

- Tests assert the confirmed timing, return and privacy clauses.
- A customer-visible copy scan fails on prohibited internal-state phrases.
- Lint, typecheck, unit tests, build and Playwright policy/accessibility checks pass.

