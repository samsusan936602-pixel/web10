import { resolveCheckoutLines } from "./catalog.mjs";
import { parseCheckoutRequest, shippingForSubtotal } from "./policy.mjs";

export async function createCheckoutSession(stripe, { origin, catalog, request }) {
  const lines = resolveCheckoutLines(catalog, parseCheckoutRequest(request).lines);
  const subtotal = lines.reduce((sum, line) => sum + line.unitAmount * line.quantity, 0);
  const shipping = shippingForSubtotal(subtotal);
  const session = await stripe.checkout.sessions.create({
    ui_mode: "embedded_page",
    mode: "payment",
    currency: "usd",
    return_url: `${origin}/checkout/success/?session_id={CHECKOUT_SESSION_ID}`,
    line_items: lines.map((line) => ({
      price_data: {
        currency: "usd",
        product_data: { name: line.name },
        unit_amount: line.unitAmount,
      },
      quantity: line.quantity,
    })),
    shipping_address_collection: { allowed_countries: ["US"] },
    billing_address_collection: "required",
    shipping_options: [
      {
        shipping_rate_data: {
          type: "fixed_amount",
          display_name: shipping.amount === 0 ? "Free US shipping" : "Standard US shipping",
          fixed_amount: { amount: shipping.amount, currency: "usd" },
          tax_behavior: "exclusive",
          tax_code: "txcd_92010001",
        },
      },
    ],
    automatic_tax: { enabled: true },
    customer_creation: "always",
    metadata: { source: "vaulted-storefront" },
  });

  if (!session.client_secret) {
    throw new Error("Stripe did not return an embedded checkout client secret");
  }
  return { clientSecret: session.client_secret };
}
