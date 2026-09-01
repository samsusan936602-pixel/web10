# Remove Stripe Checkout Design

## Goal

Remove the Stripe payment channel completely while preserving browsing, cart behavior, and a stable checkout route for the later Zenpayment integration.

## Scope

- Remove `@stripe/stripe-js` and `stripe` dependencies.
- Remove the Node checkout sidecar, Stripe webhook handling, Brevo order notification path, and Stripe-specific tests.
- Replace `/checkout/` with a static payment-unavailable page that has no external payment script or API request.
- Keep the cart Checkout link directed at `/checkout/` so customers receive a clear state instead of a broken route.
- Remove Stripe API proxy locations and Stripe CSP allow-list entries from Nginx.
- Stop and disable the Alibaba Cloud `geranoveltis-checkout` systemd unit; remove its private environment file and deployed runtime directory.
- Preserve the existing order SQLite database as an offline backup; do not claim that it is a Zenpayment order store.

## Non-goals

- Do not integrate Zenpayment in this change.
- Do not change products, carts, customer pages, DNS, Cloudflare mail routing, or Alibaba security groups.
- Do not delete payment history or use a new payment provider credential.

## User experience

The cart retains its Checkout link. The checkout route renders a static message that checkout is temporarily unavailable while payments are being upgraded, with a link back to the cart and catalog. It does not load a provider SDK, create a session, or transmit cart data to a payment provider.

## Deployment and safety

Before changing Nginx, back up `/etc/nginx`, then run `nginx -t` and reload only if it succeeds. Stop and disable the checkout sidecar only after the static release containing the replacement checkout page is active. Remove private Stripe environment material from the server without exposing it. Keep the SQLite order database in a timestamped backup directory.

## Verification

- Lint, typecheck, relevant unit tests, full static build, and static-route verification pass.
- Built assets contain no Stripe package or Stripe hostname reference.
- `https://geranoveltis.com/checkout/` returns 200 and displays the unavailable state.
- `/api/checkout/config` and `/api/stripe/webhook` no longer proxy to an application service.
- Nginx remains active and serves the homepage and cart over HTTPS.
