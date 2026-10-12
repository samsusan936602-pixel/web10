"use client";
import { useEffect, useRef, useState, type FormEvent } from "react";
import type { Cart } from "@/src/cart/cart";
import { loadPaymentScript } from './load-payment-script';
import {paymentStatus} from './payment-status';
import {tokenError} from './token-error';
type Nonce = { dataDescriptor: string; dataValue: string };
type Processor = {
  dispatchData: (
    data: unknown,
    callback: (response: {
      messages: { resultCode: string; message?:{code:string}[] };
      opaqueData?: Nonce;
    }) => void,
  ) => void;
};
type PaymentWindow = Window & { Accept?: Processor };
export function SecurePayment({ cart }: { cart: Cart }) {
  const [message, setMessage] = useState(""),
    [busy, setBusy] = useState(false),
    [separate, setSeparate] = useState(false),
    [locked, setLocked] = useState(false);
  const [loading, setLoading] = useState(true), [loadError,setLoadError] = useState(false), [retry,setRetry] = useState(0);
  const config = useRef<{ apiLoginId: string; clientKey: string } | null>(null),
    submitting = useRef(false),
    alive = useRef(true);
  const feedback = useRef<HTMLDialogElement>(null);
  const invalidField = useRef<HTMLInputElement | null>(null);
  useEffect(() => {
    if (message && feedback.current && !feedback.current.open) feedback.current.showModal();
  }, [message]);
  useEffect(() => {
    alive.current = true;
    let disposed=false;
    void Promise.all([loadPaymentScript(),fetch('/api/payments/config',{signal:AbortSignal.timeout(15000)}).then(async r=>{if(!r.ok)throw new Error();const data=await r.json();if(!data.apiLoginId||!data.clientKey)throw new Error();config.current=data;})])
      .then(()=>{if(!disposed){setLoading(false);setLoadError(false);}})
      .catch(()=>{if(!disposed){setLoading(false);setLoadError(true);}});
    return () => {
      alive.current = false;
      disposed=true;
    };
  }, [retry]);
  async function begin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting.current || locked) return;
    if (loading || loadError || !config.current || !(window as PaymentWindow).Accept) {
      setMessage(loadError ? 'Secure payment could not load. Use Retry secure payment and try again.' : 'Secure payment is still loading. Please wait a moment and try again.');
      feedback.current?.showModal();
      return;
    }
    if (!event.currentTarget.checkValidity()) {
      const field=event.currentTarget.querySelector<HTMLInputElement>('input:invalid');
      invalidField.current=field;
      const label=field?.closest('label')?.textContent?.trim() || 'required fields';
      setMessage(`Please check ${label}. Complete the required information in the correct format.`);
      feedback.current?.showModal();
      return;
    }
    submitting.current = true;
    setBusy(true);
    setMessage('Preparing your order. Please wait…');
    const form = event.currentTarget;
    const f = new FormData(form);
    const address = (prefix: string) =>
      Object.fromEntries(
        [
          "firstName",
          "lastName",
          "address",
          "city",
          "state",
          "zip",
          "country",
        ].map((k) => [k, String(f.get(prefix + k) ?? "")]),
      );
    const billTo = address("bill"),
      shipTo = separate ? address("ship") : billTo;
    let chargeStarted = false;
    try {
      if (!config.current || !(window as PaymentWindow).Accept) {
        setMessage(
          "Secure payment is still loading. Please try again shortly.",
        );
        return;
      }
      const r = await fetch("/api/payments/prepare", {
        signal: AbortSignal.timeout(20000),
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          lines: cart.lines.map((l) => ({
            variantId: l.variantId,
            quantity: l.quantity,
          })),
          customer: { email: f.get("email"), billTo, shipTo },
        }),
      });
      const session = await r.json();
      if (!r.ok) {
        setMessage(
          r.status === 422
            ? session.error
            : "Please review your cart and try again.",
        );
        return;
      }
      const read = (id: string) =>
        (form.querySelector<HTMLInputElement>("#" + id)?.value ?? "").replace(
          /\s/g,
          "",
        );
      setMessage('Securing your payment details. Please wait…');
      const nonce = await new Promise<Nonce>((resolve, reject) => {
        let finished=false;
        const timeout=setTimeout(()=>{finished=true;reject(new Error('Payment connection timed out. Please try again.'));},20000);
        (window as PaymentWindow).Accept!.dispatchData(
          {
            authData: {
              apiLoginID: config.current!.apiLoginId,
              clientKey: config.current!.clientKey,
            },
            cardData: {
              cardNumber: read("payment-card-number"),
              month: read("payment-exp-month"),
              year: read("payment-exp-year"),
              cardCode: read("payment-cvv"),
            },
          },
          (response) => {
            if(finished)return;
            finished=true;
            clearTimeout(timeout);
            if (response.messages.resultCode === "Ok" && response.opaqueData)
              resolve(response.opaqueData);
            else
              reject(new Error(tokenError(response.messages.message?.map(m=>m.code)??[])));
          },
        );
      });
      for (const id of [
        "payment-card-number",
        "payment-exp-month",
        "payment-exp-year",
        "payment-cvv",
      ]) {
        const input = form.querySelector<HTMLInputElement>("#" + id);
        if (input) input.value = "";
      }
      if (Date.now() >= session.expiresAt) {
        setMessage("Your payment session has expired. Start checkout again.");
        return;
      }
      setLocked(true);
      chargeStarted = true;
      setMessage('Submitting your payment. Please do not close this page or pay again.');
      const charge = await fetch("/api/payments/charge", {
        signal: AbortSignal.timeout(30000),
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          reference: session.reference,
          access: session.access,
          opaqueData: nonce,
        }),
      });
      const result = await charge.json();
      if ([400, 401, 403, 404, 410, 422].includes(charge.status)) {
        setLocked(false);
        setMessage(
          charge.status === 410
            ? "Your payment session has expired. Start checkout again."
            : "Please review your payment details and try again.",
        );
        return;
      }
      const initialStatus=paymentStatus(result);
      setMessage(initialStatus.message);
      if(initialStatus.terminal){setLocked(!initialStatus.retry);return;}
      for (let i = 0; i < 20 && alive.current; i++) {
        await new Promise((resolve) => setTimeout(resolve, 3000));
        const check = await fetch("/api/payments/verify", {
          signal: AbortSignal.timeout(15000),
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({
            reference: session.reference,
            access: session.access,
            transactionId: result.transactionId,
          }),
        });
        const verified = await check.json();
        const nextStatus=paymentStatus(verified);
        setMessage(nextStatus.message);
        if(nextStatus.terminal){setLocked(!nextStatus.retry);return;}
      }
      setMessage('Your payment is still being verified. Please contact support before submitting another payment.');
    } catch (error) {
      setMessage(
        chargeStarted
          ? "Your payment is being verified. Please contact support before trying again."
          : error instanceof Error &&
              (error.message.startsWith("Check your card") || error.message.startsWith('Payment connection timed out') || error.message.startsWith('Secure payment') || error.message.startsWith('The payment connection'))
            ? error.message
            : "We could not complete your request. Please check your connection.",
      );
    } finally {
      submitting.current = false;
      setBusy(false);
    }
  }
  const fields = (prefix: string) =>
    ["firstName", "lastName", "address", "city", "state", "zip", "country"].map(
      (key) => {
        const labels: Record<string, string> = {
          firstName: "First name",
          lastName: "Last name",
          address: "Street address",
          city: "City",
          state: "State / region (US: two letters)",
          zip: "ZIP / postal code",
          country: "Country code (US for United States)",
        };
        return (
          <label key={key} className="grid gap-1 text-sm">
            {labels[key]}
            <input
              name={prefix + key}
              required
              defaultValue={key === "country" ? "US" : undefined}
              readOnly={prefix === "ship" && key === "country"}
              maxLength={key === "country" ? 2 : 60}
              className="min-h-11 rounded border p-2"
            />
          </label>
        );
      },
    );
  return (
    <section>
      <dialog ref={feedback} aria-labelledby="payment-feedback-title" aria-describedby="payment-feedback-message" className="fixed inset-0 m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl border-0 bg-white p-6 text-[var(--ink)] shadow-xl backdrop:bg-black/50" onClose={()=>{invalidField.current?.focus();invalidField.current?.scrollIntoView({block:'center',behavior:'smooth'});invalidField.current=null;}}>
        <h2 id="payment-feedback-title" className="text-3xl">Payment update</h2>
        <p id="payment-feedback-message" role="status" aria-live="polite" className="my-5 leading-7">{message}</p>
        <button type="button" className="min-h-11 rounded-full bg-[var(--ink)] px-6 font-bold text-white" onClick={()=>feedback.current?.close()}>OK</button>
      </dialog>
      {loading && <p role="status">Loading secure payment…</p>}
      {loadError && <div role="alert"><p>Secure payment could not load. Check your connection and retry.</p><button type="button" className="my-3 underline" onClick={()=>{setLoadError(false);setLoading(true);setRetry(n=>n+1);}}>Retry secure payment</button></div>}
      <h1 className="text-5xl">Secure payment</h1>
      <p className="mt-4">
        Your payment details are encrypted and processed securely.
      </p>
      {message && (
        <p role="status" className="my-5 font-semibold">
          {message}
        </p>
      )}
      <form noValidate onSubmit={begin} className="mt-6 grid gap-4">
        <fieldset disabled={busy || locked} className="grid gap-4">
          <label className="grid gap-1">
            Email address
            <input
              type="email"
              name="email"
              required
              className="min-h-11 rounded border p-2"
            />
          </label>
          <fieldset className="grid gap-3">
            <legend className="mb-3 font-bold">Billing address</legend>
            {fields("bill")}
          </fieldset>
          <label>
            <input
              type="checkbox"
              checked={separate}
              onChange={(e) => setSeparate(e.target.checked)}
            />{" "}
            Use a separate US shipping address
          </label>
          <p className="text-sm">
            For billing addresses outside the United States, provide a separate
            US shipping address.
          </p>
          {separate && (
            <fieldset className="grid gap-3">
              <legend className="mb-3 font-bold">US shipping address</legend>
              {fields("ship")}
            </fieldset>
          )}
          <fieldset className="grid gap-3">
            <legend className="mb-3 font-bold">Card details</legend>
            <label className="grid gap-1">
              Card number
              <input
                id="payment-card-number"
                inputMode="numeric"
                autoComplete="cc-number"
                required
                maxLength={23}
                className="min-h-11 rounded border p-2"
              />
            </label>
            <div className="grid grid-cols-3 gap-3">
              <label>
                Expiry month
                <input
                  id="payment-exp-month"
                  inputMode="numeric"
                  autoComplete="cc-exp-month"
                  placeholder="MM"
                  required
                  pattern="0?[1-9]|1[0-2]"
                  maxLength={2}
                  className="min-h-11 w-full rounded border p-2"
                />
              </label>
              <label>
                Expiry year
                <input
                  id="payment-exp-year"
                  inputMode="numeric"
                  autoComplete="cc-exp-year"
                  placeholder="YYYY"
                  required
                  pattern="[0-9]{4}"
                  maxLength={4}
                  className="min-h-11 w-full rounded border p-2"
                />
              </label>
              <label>
                Security code
                <input
                  id="payment-cvv"
                  type="password"
                  inputMode="numeric"
                  autoComplete="cc-csc"
                  required
                  pattern="[0-9]{3,4}"
                  maxLength={4}
                  className="min-h-11 w-full rounded border p-2"
                />
              </label>
            </div>
          </fieldset>
          <button
            disabled={busy || locked}
            className="rounded-full bg-[var(--ink)] p-3 font-bold text-white"
          >
            {busy
              ? "Processing…"
              : locked
                ? "Payment being verified"
                : "Pay securely"}
          </button>
        </fieldset>
      </form>
    </section>
  );
}
