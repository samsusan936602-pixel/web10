import {render,screen,fireEvent,waitFor} from '@testing-library/react';
import {beforeEach,afterEach,it,expect,vi} from 'vitest';
import {SecurePayment} from '@/src/components/checkout/secure-payment';
import {EMPTY_CART} from '@/src/cart/cart';
vi.mock('@/src/components/checkout/load-payment-script',()=>({loadPaymentScript:()=>Promise.resolve()}));
beforeEach(()=>{
 HTMLDialogElement.prototype.showModal=function(){this.setAttribute('open','');};
 HTMLDialogElement.prototype.close=function(){this.removeAttribute('open');};
 vi.stubGlobal('fetch',vi.fn().mockResolvedValue({ok:true,json:async()=>({apiLoginId:'public-id',clientKey:'public-key'})}));
 Object.assign(window,{Accept:{dispatchData:vi.fn()}});
});
afterEach(()=>vi.unstubAllGlobals());
it('shows a visible dialog identifying the first missing field without submitting payment',async()=>{
 render(<SecurePayment cart={EMPTY_CART}/>);
 await waitFor(()=>expect(screen.queryByText('Loading secure payment…')).toBeNull());
 fireEvent.click(screen.getByRole('button',{name:'Pay securely'}));
 expect(screen.getByRole('dialog')).toBeVisible();
 expect(screen.getByRole('dialog')).toHaveTextContent('Please check Email address');
 expect(fetch).toHaveBeenCalledTimes(1);
});
it('explains a payment configuration failure when Pay is clicked',async()=>{
 vi.mocked(fetch).mockRejectedValue(new Error('offline'));
 render(<SecurePayment cart={EMPTY_CART}/>);
 await screen.findByRole('button',{name:'Retry secure payment'});
 fireEvent.click(screen.getByRole('button',{name:'Pay securely'}));
 expect(screen.getByRole('dialog')).toHaveTextContent('Use Retry secure payment');
});
