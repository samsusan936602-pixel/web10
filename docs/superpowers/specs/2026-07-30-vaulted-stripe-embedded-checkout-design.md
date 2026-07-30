# VAULTED Stripe Embedded Checkout Design

**Date:** 2026-07-30  
**Status:** Approved for implementation  
**Scope:** Guest checkout, one-time USD payments, United States shipping, Stripe Tax, and merchant order notification.

## Goal

Replace the demo checkout with a live Stripe Embedded Checkout flow. Guests must be able to add published inventory to the local cart, open `/checkout/`, complete payment without creating an account, and receive a confirmed return page. VAULTED must receive a trusted order notification at `support@geranoveltis.com`.

## Selected approach: A — server-authoritative Stripe Session

Keep the storefront statically served by Nginx and add a small, isolated Node service behind the existing Nginx host for `/api/checkout/*`. Stripe remains the payment and order record; a local SQLite webhook ledger stores only Stripe event/session IDs and notification state so retries cannot duplicate merchant notifications.

The browser sends only variant IDs and quantities. The API rehydrates every line from the canonical published catalog, rejects unavailable or altered lines, calculates the USD subtotal, chooses shipping, and creates the Stripe Checkout Session. It never accepts browser-supplied product names, unit prices, totals, tax, or shipping amounts.

This is preferable to a full dynamic Next.js migration because it minimizes production surface area. It is preferable to Stripe-hosted Checkout because the requested payment form remains embedded at `/checkout/`.

## Customer experience

1. Any visitor can add items to the local cart. Sign-in is not required.
2. `/cart/` links to `/checkout/` when it contains purchasable lines.
3. `/checkout/` shows `Your cart is empty` and a catalog link when the cart has no lines.
4. For a valid cart, the page creates one embedded Checkout Session and mounts Stripe’s form. Stripe collects email, US shipping address, tax-required address fields, and payment details.
5. The site retains a right-side order summary. Stripe presents the final shipping and calculated tax within its embedded form.
6. Stripe returns the customer to `/checkout/success/?session_id={CHECKOUT_SESSION_ID}`. The success page calls a server endpoint that returns only the verified order summary. It clears the local cart only when `payment_status` is `paid`.

## Payment and shipping policy

- Currency: USD only.
- Payment: one-time payment Checkout Session, `ui_mode: "embedded"`.
- Shipping address: United States only (`US`).
- Shipping: `$7.95` when subtotal is below `$75.00`; free at or above `$75.00`.
- Automatic tax: enabled for every session. Shipping uses Stripe’s shipping tax code `txcd_92010001` and exclusive tax behavior.
- Product prices and availability: read from the canonical catalog at session creation time.
- Tax responsibility: Stripe Tax must have the merchant’s applicable US tax registrations configured in the Stripe Dashboard before taxes can be calculated where required.

## Server API

`POST /api/checkout/session`

- Input: a bounded array of `{ variantId, quantity }`.
- Validates schema, deduplicates variants, and rejects invalid, unavailable, or over-quantity lines with a customer-safe error.
- Creates a Checkout Session with server-derived `price_data`, automatic tax, US shipping address collection, one applicable shipping option, and `return_url` set to the approved success URL.
- Returns only the Checkout Session client secret and safe summary data.

`GET /api/checkout/session-status?session_id=...`

- Retrieves the session from Stripe server-side.
- Returns a minimal status and order summary for the success page; no card, address, or full customer data is returned to the browser.

`POST /api/stripe/webhook`

- Uses the unmodified raw request body and Stripe signature verification.
- Handles `checkout.session.completed` and `checkout.session.async_payment_succeeded` idempotently using the SQLite event/session ledger.
- Retrieves authoritative line items and sends a merchant order notification to `support@geranoveltis.com` through the existing Brevo channel.
- Returns a non-2xx status on verification or notification failure so Stripe can retry delivery.

## Secrets and deployment

The Stripe secret key, publishable key, webhook signing secret, and Brevo key live only in the server service environment. They are never committed, rendered into static HTML, or sent to the browser. The browser receives only the Stripe publishable key and a short-lived Checkout Session client secret. The checkout-session endpoint is rate-limited and accepts a tightly validated JSON body.

Nginx proxies `/api/checkout/` and `/api/stripe/webhook` to the sidecar service while retaining the existing static release path for the storefront. The service is started by systemd, health-checked locally, and deployed with the site release.

## Failure handling

- Empty, stale, unavailable, malformed, or out-of-stock carts cannot create a Session.
- API errors leave the cart intact and present a retry-safe message.
- The success page distinguishes paid, processing, unpaid, and expired sessions.
- Orders are fulfilled from verified webhook events, not from the success-page redirect.
- Duplicate webhook deliveries are deduplicated by Stripe event ID/session ID before sending another merchant notification.

## Verification

Tests must cover server-side price and inventory validation, the $75 shipping threshold, US-only address configuration, automatic tax configuration, empty-cart UI, session creation errors, webhook signature validation, duplicate-event handling, and success-page cart clearing only after a paid session.

Before production handoff: run lint, typecheck, full tests, production build, static verification, service health checks, Stripe webhook verification, and an end-to-end guest flow using Stripe test mode. Live mode is verified without making an unapproved real charge.
