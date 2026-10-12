let pending: Promise<void> | null = null;
export function loadPaymentScript(): Promise<void> {
  if (pending) return pending;
  pending = (async () => {
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        await new Promise<void>((resolve, reject) => {
          const paymentWindow=window as Window & {isReady?:boolean};
          paymentWindow.isReady=false;
          document.querySelector('script[data-secure-payment]')?.remove();
          const script = document.createElement('script');
          script.src = 'https://js.authorize.net/v1/Accept.js';
          script.dataset.securePayment = 'true';
          script.async = true;
          const timer = setTimeout(() => finish(false), 15000);
          let finished = false;
          function finish(ok: boolean) {
            if (finished) return;
            finished = true;
            clearTimeout(timer);
            script.onload = null;
            script.onerror = null;
            document.body.removeEventListener('handshake',handshake);
            if (ok) resolve();
            else { script.remove(); reject(new Error('Secure payment could not load. Check your connection and retry.')); }
          }
          function handshake(){queueMicrotask(()=>{if(paymentWindow.isReady===true)finish(true);});}
          document.body.addEventListener('handshake',handshake);
          script.onload = () => {if(paymentWindow.isReady===true)finish(true);};
          script.onerror = () => finish(false);
          document.head.appendChild(script);
        });
        return;
      } catch (error) {
        if (attempt === 2) throw error;
        await new Promise(resolve => setTimeout(resolve, 1000 * (attempt + 1)));
      }
    }
  })().catch(error => { pending = null; throw error; });
  return pending;
}
