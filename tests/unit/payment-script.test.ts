import {afterEach,expect,it,vi} from 'vitest';
afterEach(()=>{vi.useRealTimers();document.head.querySelectorAll('script[data-secure-payment]').forEach(s=>s.remove());});
it('retries a failed script request and resolves on successful load',async()=>{
 vi.resetModules();vi.useFakeTimers();const {loadPaymentScript}=await import('@/src/components/checkout/load-payment-script');
 const promise=loadPaymentScript();const first=document.querySelector('script[data-secure-payment]')!;
 first.dispatchEvent(new Event('error'));await vi.advanceTimersByTimeAsync(1000);
 const second=document.querySelector('script[data-secure-payment]')!;expect(second).not.toBe(first);
 second.dispatchEvent(new Event('load'));
 Object.assign(window,{isReady:true});document.body.dispatchEvent(new Event('handshake'));await vi.advanceTimersByTimeAsync(0);await expect(promise).resolves.toBeUndefined();
});
it('times out after bounded attempts and permits manual retry',async()=>{
 vi.resetModules();vi.useFakeTimers();const {loadPaymentScript}=await import('@/src/components/checkout/load-payment-script');
 const failed=loadPaymentScript().catch(e=>e);await vi.advanceTimersByTimeAsync(50000);
 expect(await failed).toBeInstanceOf(Error);expect(document.querySelector('script[data-secure-payment]')).toBeNull();
 const retry=loadPaymentScript();Object.assign(window,{isReady:true});document.body.dispatchEvent(new Event('handshake'));await vi.advanceTimersByTimeAsync(0);await expect(retry).resolves.toBeUndefined();
});
it('does not enable payment when only the bootstrap script has loaded',async()=>{
 vi.resetModules();vi.useFakeTimers();const {loadPaymentScript}=await import('@/src/components/checkout/load-payment-script');
 let ready=false;const p=loadPaymentScript().then(()=>{ready=true;});
 document.querySelector('script[data-secure-payment]')!.dispatchEvent(new Event('load'));await vi.advanceTimersByTimeAsync(10);expect(ready).toBe(false);
 Object.assign(window,{isReady:true});document.body.dispatchEvent(new Event('handshake'));await vi.advanceTimersByTimeAsync(0);await p;expect(ready).toBe(true);
});
