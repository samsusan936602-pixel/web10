# Payment migration record

The current integration uses the site's own checkout form with browser-side Accept.js tokenization. The server receives a one-time opaque payment token and submits an authCaptureTransaction. Card number, expiry and security-code inputs have no form names and are never included in the site's JSON requests. The hosted iframe design was superseded by the merchant's request.

## Rules

- Currency: USD. Tax: 0.00 by merchant instruction.
- Shipping: 7.95 below 75.00 merchandise subtotal; free at or above 75.00.
- US shipping address required; international billing requires a separate US shipping address.
- Public UI uses neutral Secure payment wording. Network requests necessarily identify the tokenization endpoint.
- SAQ A-EP eligibility must be reviewed with the acquirer for the self-hosted card form. The earlier ASV report does not establish compliance for the changed payment integration.

## Runtime

- Service: geranoveltis-payments; loopback port 3101.
- Code: /opt/geranoveltis-payments/current/server/payment-server.mjs
- Secrets: /etc/geranoveltis-payments.env, root-only mode 600.
- Durable order state and minimum event log: /var/lib/geranoveltis-payments, service-owned mode 700; files mode 600.
- Routes: GET /api/health, GET /api/payments/config, POST /api/payments/prepare, POST /api/payments/charge, POST /api/payments/verify, POST /api/payments/webhook.
- Each prepared order expires after fifteen minutes. A conditional database update prevents repeat charge calls for one order reference. Unknown transaction outcomes stay pending for reconciliation rather than being retried as fresh charges.
- The webhook accepts raw-body HMAC-SHA512 with the Signature Key text as the HMAC key. An actual gateway ping confirmed this encoding; decoding the text as hex bytes caused a 401. The digest is hex and compared in constant time.
- Webhooks are durably queued before acknowledgement; transaction details reconcile invoice and amount before status confirmation. No full gateway responses or card data are logged.

## Deployment evidence

- Live account authentication and USD supported confirmed; merchant isTestMode false.
- Hosted token creation was verified before the merchant switched to the self-hosted form; it is not evidence of authorization or settlement.
- Actual gateway webhook ping: 200. Synthetic valid signature: 200. Invalid signature: 401.
- Old site-specific Stripe webhook removed; old runtime and environment removed. Old order database retained.
- Nginx backup: /etc/nginx.backup-20260908-own-payment. Static prior releases remain for operational recovery; do not restore a former payment integration without restoring and auditing its matching configuration.

## Remaining merchant tasks

- Rotate the webhook Signature Key because it was shared in chat, then securely update the server environment and rerun the actual gateway ping.
- Confirm card-not-present/e-commerce entitlement, Payment Form required-field settings and AFDS rules in Merchant Interface; API account authentication does not prove these controls.
- No real card submission, authorization, capturedPendingSettlement, settlement or bank funding has been tested.
- Order email delivery is not enabled in this release; the existing Brevo IP authorization issue remains and must not block transaction processing.
