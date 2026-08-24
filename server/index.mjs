import { createServer } from "node:http";
import { mkdirSync } from "node:fs";
import { dirname } from "node:path";
import { pathToFileURL } from "node:url";
import { DatabaseSync } from "node:sqlite";
import Stripe from "stripe";
import { loadCatalog } from "./checkout/catalog.mjs";
import { sendOrderNotification } from "./checkout/notifications.mjs";
import { initialiseOrders, recordFulfilledSession } from "./checkout/orders.mjs";
import { createCheckoutSession } from "./checkout/session.mjs";

function json(status, body) { return { status, body }; }

export function createCheckoutServer({ env = process.env, stripe: suppliedStripe, db: suppliedDb, fetcher = fetch } = {}) {
  const stripe = suppliedStripe ?? (env.STRIPE_SECRET_KEY ? new Stripe(env.STRIPE_SECRET_KEY) : null);
  let db = suppliedDb;
  function orders() {
    if (!db) {
      if (!env.ORDERS_DB_PATH) throw new Error("Orders database is not configured");
      mkdirSync(dirname(env.ORDERS_DB_PATH), { recursive: true });
      db = new DatabaseSync(env.ORDERS_DB_PATH);
      initialiseOrders(db);
    }
    return db;
  }
  async function handle(request) {
    if (request.method === "GET" && request.path === "/api/checkout/config") {
      return env.STRIPE_PUBLISHABLE_KEY ? json(200, { publishableKey: env.STRIPE_PUBLISHABLE_KEY }) : json(503, { error: "Checkout is unavailable" });
    }
    if (request.method === "POST" && request.path === "/api/checkout/session") {
      if (!stripe || !env.CHECKOUT_CATALOG_PATH || !request.origin) return json(503, { error: "Checkout is unavailable" });
      try {
        return json(201, await createCheckoutSession(stripe, { origin: request.origin, catalog: loadCatalog(env.CHECKOUT_CATALOG_PATH), request: JSON.parse(request.rawBody ?? "{}") }));
      } catch (error) {
        console.error("Checkout Session creation failed:", error instanceof Error ? error.message : error);
        return json(400, { error: "Unable to start checkout" });
      }
    }
    if (request.method === "POST" && request.path === "/api/stripe/webhook") {
      const signature = request.headers?.["stripe-signature"];
      if (!signature || !stripe || !env.STRIPE_WEBHOOK_SECRET) return json(400, { error: "Invalid webhook" });
      try {
        const event = stripe.webhooks.constructEvent(request.rawBody ?? "", signature, env.STRIPE_WEBHOOK_SECRET);
        if (event.type === "checkout.session.completed" || event.type === "checkout.session.async_payment_succeeded") {
          const session = event.data.object;
          if (recordFulfilledSession(orders(), session)) await sendOrderNotification(fetcher, { apiKey: env.BREVO_API_KEY, from: env.ORDER_FROM_EMAIL, session });
        }
        return json(200, { received: true });
      } catch { return json(400, { error: "Invalid webhook" }); }
    }
    return json(404, { error: "Not found" });
  }
  return { handle };
}

async function readBody(request) { const chunks = []; for await (const chunk of request) chunks.push(chunk); return Buffer.concat(chunks).toString("utf8"); }
function run() {
  const app = createCheckoutServer();
  createServer(async (request, response) => {
    const rawBody = request.method === "POST" ? await readBody(request) : "";
    const result = await app.handle({ method: request.method, path: new URL(request.url, "http://localhost").pathname, rawBody, headers: request.headers, origin: `${request.headers["x-forwarded-proto"] ?? "https"}://${request.headers.host}` });
    response.writeHead(result.status, { "content-type": "application/json", "cache-control": "no-store" }); response.end(JSON.stringify(result.body));
  }).listen(Number(process.env.PORT ?? 3101), "127.0.0.1");
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) run();
