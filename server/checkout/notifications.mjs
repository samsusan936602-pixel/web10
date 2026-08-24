const SUPPORT_ADDRESS = "support@geranoveltis.com";

export async function sendOrderNotification(fetcher, { apiKey, from, session }) {
  const response = await fetcher("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: { "api-key": apiKey, "content-type": "application/json" },
    body: JSON.stringify({
      sender: { email: from },
      to: [{ email: SUPPORT_ADDRESS }],
      subject: `New paid order ${session.id}`,
      textContent: `Stripe Checkout Session: ${session.id}\nTotal: ${((session.amount_total ?? 0) / 100).toFixed(2)} USD`,
    }),
  });
  if (!response.ok) throw new Error(`Brevo order notification failed: ${response.status}`);
}
