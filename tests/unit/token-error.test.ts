import {expect,it} from 'vitest';
import {tokenError} from '@/src/components/checkout/token-error';
it('distinguishes library initialization from card validation',()=>{
 expect(tokenError(['E_WC_03'])).toContain('could not initialize');
 expect(tokenError(['E_WC_14'])).not.toContain('card number');
 expect(tokenError(['E_WC_05'])).toBe('Check your card number.');
});
it('does not blame a customer card for invalid merchant credentials',()=>{
 expect(tokenError(['E_WC_21'])).toContain('configuration');
 expect(tokenError(['E_WC_15'])).toContain('security code');
});
